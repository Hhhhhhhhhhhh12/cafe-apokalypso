import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../src/game/engine/gameState";
import { createInitialDayManagement } from "../src/game/engine/management";
import { getHouseOffers, getOperationPlan, getOperationStep } from "../src/game/engine/operation";
import { gameReducer } from "../src/game/engine/reducer";
import { readGameSave } from "../src/game/engine/save";
import type { ProductId } from "../src/game/types/content";
import type { GameState } from "../src/game/types/game";
import { OperationControls } from "../src/ui/cafe/OperationControls";

function opened() {
  const base = createInitialGameState();
  return gameReducer({ ...base, day: 3, dayPhase: "day_start",
    dayManagement: createInitialDayManagement(base.resources.reputation, 3) }, { type: "open_day" });
}
function choose(state: GameState, cashProductId: ProductId | null) {
  return gameReducer(state, { type: "set_operation_plan", priority: "cash", reserve: 0, cashProductId });
}
function runOne(state: GameState) {
  const running = gameReducer(state, { type: "start_operation" });
  return gameReducer(running, { type: "operation_tick", day: running.day, generation: getOperationPlan(running).generation });
}

describe("house offer stock allocation", () => {
  it("sells the chosen pastry while preserving beans and the existing sale ledger", () => {
    const before = choose(opened(), "croissant");
    const after = runOne(before);
    expect(after.supplies.coffee).toBe(before.supplies.coffee);
    expect(after.supplies.pastries).toBe(before.supplies.pastries - 1);
    expect(after.resources.money - before.resources.money).toBeCloseTo(after.dayManagement.moneyEarned - before.dayManagement.moneyEarned);
    expect(after.dayManagement.customersServed).toBe(1);
  });
  it("pauses on a sold-out house recipe even when another recipe is available", () => {
    const base = opened();
    const before = choose({ ...base, supplies: { ...base.supplies, pastries: 1 } }, "croissant");
    const first = runOne(before);
    expect(getOperationStep(first)).toMatchObject({ kind: "pause" });
    const blocked = runOne(first);
    expect(blocked.supplies).toEqual(first.supplies);
    expect(blocked.dayManagement.customersServed).toBe(1);
    expect(blocked.dayManagement.actionPointsSpent).toBe(first.dayManagement.actionPointsSpent);
    expect(getOperationStep(choose(blocked, null)).kind).toBe("serve");
  });
  it("keeps the house choice across Care and reload without automatically running", () => {
    const selected = choose(opened(), "croissant");
    const care = gameReducer(selected, { type: "set_operation_plan", priority: "care", reserve: 1 });
    expect(getOperationPlan(care).cashProductId).toBe("croissant");
    expect(getOperationStep(care)).toMatchObject({ kind: "serve", product: { id: "filterkaffee" } });
    const running = gameReducer(selected, { type: "start_operation" });
    const loaded = readGameSave({ getItem: () => JSON.stringify(running), setItem() {}, removeItem() {} });
    expect(loaded.status).toBe("loaded");
    if (loaded.status !== "loaded") throw new Error("Expected valid save");
    expect(getOperationPlan(loaded.state)).toMatchObject({ cashProductId: "croissant", running: false });
  });
  it("preserves legacy Auto behavior and rejects unknown saved recipes", () => {
    const legacy = choose(opened(), null);
    expect(getOperationPlan(legacy).cashProductId).toBeUndefined();
    expect(getOperationStep(legacy).kind).toBe("serve");
    const invalid = { ...legacy, dayManagement: { ...legacy.dayManagement, operation: { ...getOperationPlan(legacy), cashProductId: "unknown" } } };
    expect(readGameSave({ getItem: () => JSON.stringify(invalid), setItem() {}, removeItem() {} }).status).toBe("load-failed");
  });
  it("does not unlock a recipe through a plan action or an edited otherwise-valid save", () => {
    const state = opened();
    expect(choose(state, "handfilter")).toEqual(state);
    const edited = { ...state, dayManagement: { ...state.dayManagement, operation: { ...getOperationPlan(state), priority: "cash" as const, cashProductId: "handfilter" as const } } };
    expect(getOperationStep(edited)).toMatchObject({ kind: "pause" });
    expect(runOne(edited).supplies).toEqual(state.supplies);
  });
  it("counts stock-limited portions with the actual helper requirement and minimum unit", () => {
    const base = opened();
    const state = { ...base, supplies: { coffee: 5, milk: 2, pastries: 1 } };
    const ordinary = getHouseOffers(state).find(offer => offer.product.id === "cappuccino")!;
    expect(ordinary.portions).toBe(2);
    const helped = { ...state, helperAssignment: { helperId: "nino" as const, taskId: "barista" as const, dailyCost: 10, locked: true, flavorLine: "", autonomyLevel: "learning" as const } };
    const barista = getHouseOffers(helped).find(offer => offer.product.id === "cappuccino")!;
    const milk = barista.requirements.find(item => item.ingredient === "milk")!;
    expect(barista.portions).toBe(Math.min(5, Math.floor(2 / milk.amount)));
    expect(barista.portions).toBe(ordinary.portions); // Existing one-unit recipes cannot save fractional milk.
  });
  it("pauses before applying a changed offer and invalidates the old timer", () => {
    const running = gameReducer(choose(opened(), "croissant"), { type: "start_operation" });
    const changed = choose(running, "espresso");
    expect(getOperationPlan(changed).running).toBe(false);
    const stale = gameReducer(changed, { type: "operation_tick", day: changed.day, generation: getOperationPlan(running).generation });
    expect(stale).toEqual(changed);
    expect(changed.supplies).toEqual(running.supplies);
  });
  it("makes a drinks-only house offer use Nino's quality work, capped across reload", () => {
    const base = opened();
    const morning = { ...base, day: 5 as const, dayPhase: "day_start" as const,
      dayManagement: createInitialDayManagement(base.resources.reputation, 5), unlocks: { ...base.unlocks, staff: true } };
    const hired = gameReducer(morning, { type: "select_helper", helperId: "nino", taskId: "barista" });
    let state = choose(gameReducer(hired, { type: "open_day" }), "filterkaffee");
    expect(getHouseOffers(state).find(offer => offer.product.id === "filterkaffee")?.reputation).toBe(1);
    expect(getHouseOffers(state).find(offer => offer.product.id === "croissant")?.reputation).toBe(0);
    expect(getHouseOffers(state).find(offer => offer.product.id === "kaffee-croissant")?.reputation).toBe(0);
    state = runOne(state);
    expect(state.dayManagement.baristaReputationBonus).toBe(1);
    const saved = readGameSave({ getItem: () => JSON.stringify(state), setItem() {}, removeItem() {} });
    if (saved.status !== "loaded") throw new Error("Expected valid save");
    state = saved.state;
    for (let n = 0; n < 3; n++) state = runOne(state);
    expect(state.dayManagement.customersServed).toBe(4);
    expect(state.dayManagement.baristaReputationBonus).toBe(3);
    expect(getHouseOffers(state).find(offer => offer.product.id === "filterkaffee")?.reputation).toBe(0);
    const counter = gameReducer(gameReducer(morning, { type: "select_helper", helperId: "nino", taskId: "counter" }), { type: "open_day" });
    expect(getHouseOffers(counter).find(offer => offer.product.id === "filterkaffee")?.reputation).toBe(0);
  });
  it("makes each product image part of one accessible recipe button", () => {
    const markup = renderToStaticMarkup(<OperationControls gameState={choose(opened(), "croissant")} onAction={() => {}} />);
    expect(markup).toContain('aria-label="House recipe"');
    expect(markup).toContain('aria-label="Croissant: 6 portions in stock, 2.7 Asche after ingredients, before wages and overhead"');
    expect(markup.match(/data-product="croissant"/g)).toHaveLength(1);
    expect(markup).toContain("6 portions in stock");
  });
});
