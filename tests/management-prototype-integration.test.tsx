import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../src/game/engine/gameState";
import { createInitialDayManagement } from "../src/game/engine/management";
import { gameReducer } from "../src/game/engine/reducer";
import { getTomorrowHelperBudget } from "../src/game/engine/selectors";
import { readGameSave } from "../src/game/engine/save";
import { GuestService } from "../src/ui/cafe/GuestService";
import { RestockControls } from "../src/ui/cafe/CafeManagement";
const noop = () => {};
function dayFive() {
  const base = createInitialGameState();
  const morning = { ...base, day: 5 as const, dayPhase: "day_start" as const,
    dayManagement: createInitialDayManagement(base.resources.reputation, 5),
    unlocks: { ...base.unlocks, staff: true } };
  return gameReducer(gameReducer(morning, { type: "select_helper", helperId: "jana", taskId: "service" }), { type: "open_day" });
}

describe("management prototype in the current cafe", () => {
  it("keeps double espresso and the staffed counter bonus separate, with per-guest recovery and a truthful recap", () => {
    const fitted = gameReducer(dayFive(), { type: "install_second_brew_group" });
    const double = gameReducer(fitted, { type: "serve_double_espresso" });
    expect(double.dayManagement.customersServed).toBe(2);
    expect(double.dayManagement.helperExtraOrdersRemaining).toBe(1);
    const before = { ...double, dayManagement: { ...double.dayManagement, actionPointsRemaining: 1 } };
    const after = gameReducer(before, { type: "run_staff_service" });
    expect(after.dayManagement.customersServed).toBe(4);
    expect(after.dayManagement.actionPointsRemaining).toBe(0);
    expect(after.dayManagement.helperExtraOrdersRemaining).toBe(0);
    expect(after.dayManagement.dayFiveHelperImpact?.extraOrders).toBe(1);
    expect(after.dayManagement.doubleEspressoServed).toBe(true);
    expect(after.dayManagement.servedGuestIds?.length).toBe(4);
    expect(after.dayManagement.heartsRestored).toBeGreaterThan(before.dayManagement.heartsRestored ?? 0);
    expect(after.dayManagement.rush).toMatchObject({ satisfied: 2, tip: 4, reputationGained: 2 });
    expect(after.dayManagement.moneyEarned - before.dayManagement.moneyEarned)
      .toBeCloseTo(after.resources.money - before.resources.money);
    expect(gameReducer(after, { type: "run_staff_service" }).supplies).toEqual(after.supplies);
  });
  it("preserves a partial staffed rush across reload without charging for the blocked second order", () => {
    const fitted = gameReducer(dayFive(), { type: "install_second_brew_group" });
    const double = gameReducer(fitted, { type: "serve_double_espresso" });
    const before = { ...double, supplies: { ...double.supplies, coffee: 1 } };
    const partial = gameReducer(before, { type: "run_staff_service" });
    expect(partial.dayManagement.customersServed).toBe(3);
    expect(partial.dayManagement.rush).toMatchObject({ satisfied: 1, tip: 0 });
    expect(partial.dayManagement.helperExtraOrdersRemaining).toBe(1);
    expect(partial.dayManagement.actionPointsSpent - before.dayManagement.actionPointsSpent).toBe(1);
    const storage = { getItem: () => JSON.stringify(partial), setItem() {}, removeItem() {} };
    const saved = readGameSave(storage);
    expect(saved.status).toBe("loaded");
    if (saved.status !== "loaded") throw new Error("Expected a playable mid-rush save");
    const blocked = gameReducer(saved.state, { type: "run_staff_service" });
    expect(blocked.resources).toEqual(partial.resources);
    expect(blocked.dayManagement).toEqual(partial.dayManagement);
  });
  it("offers the counter action only for assigned counter staff and disables it without capacity", () => {
    const state = dayFive();
    const render = (gameState: typeof state) => renderToStaticMarkup(<GuestService gameState={gameState} onServeProduct={noop} onRunStaffService={noop} />);
    expect(render(state)).toContain("Start counter service");
    expect(render({ ...state, helperAssignment: null })).not.toContain("Start counter service");
    const exhausted = render({ ...state, dayManagement: { ...state.dayManagement, actionPointsRemaining: 0 } });
    expect(exhausted).toMatch(/disabled="">Start counter service/);
  });
  it("shows tomorrow's actual trial fee and remaining or missing cash in the active restock panel", () => {
    const base = createInitialGameState();
    const state = { ...base, day: 2 as const, dayPhase: "day_end" as const,
      pendingSupplyPurchase: { coffee: 1, milk: 0, pastries: 0 }, resources: { ...base.resources, money: 4 } };
    expect(getTomorrowHelperBudget(state, 3.2)).toMatchObject({ fee: 2, balanceAfterHiring: 1.2 });
    const render = (gameState: typeof state) => renderToStaticMarkup(<RestockControls gameState={gameState} onSetSupplyPurchase={noop} onConfirmSupplyPurchase={noop} onSkipRestocking={noop} />);
    expect(render(state)).toContain("1.2 Asche left after restocking and hiring");
    expect(render({ ...state, resources: { ...state.resources, money: 1 } })).toContain("1.8 Asche short after restocking");
    expect(render({ ...state, resources: { ...state.resources, money: 2.8 } })).toContain("would empty the till");
    expect(getTomorrowHelperBudget({ ...state, day: 7 }, 100)).toBeNull();
    expect(getTomorrowHelperBudget({ ...state, day: 1 }, 100)).toBeNull();
  });
  it.each([2, 3, 4, 5, 6] as const)("matches the helper forecast after Day %s to the actual next-opening fee", (day) => {
    const base = createInitialGameState();
    const closed = { ...base, day, dayPhase: "day_end" as const };
    const forecast = getTomorrowHelperBudget(closed, 100);
    expect(forecast?.fee).toBe(day === 2 ? 2 : 7);
    const nextDay = (day + 1) as 3 | 4 | 5 | 6 | 7;
    const morning = { ...base, day: nextDay, dayPhase: "day_start" as const,
      resources: { ...base.resources, money: 100 },
      unlocks: { ...base.unlocks, staff: true },
      dayManagement: createInitialDayManagement(base.resources.reputation, nextDay) };
    const assigned = gameReducer(morning, { type: "select_helper", helperId: "jana", taskId: "service" });
    const opened = gameReducer(assigned, { type: "open_day" });
    expect(opened.resources.money).toBe(forecast?.balanceAfterHiring);
    expect(opened.helperAssignment?.dailyCost).toBe(forecast?.fee);
  });
});
