import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../src/game/engine/gameState";
import { gameReducer } from "../src/game/engine/reducer";
import { getRecipeRestockPlans, getRestockPreview } from "../src/game/engine/selectors";
import type { GameState } from "../src/game/types/game";
import { RestockControls } from "../src/ui/cafe/CafeManagement";

function evening(day: 2 | 3 = 2): GameState {
  const base = createInitialGameState();
  return { ...base, day, dayPhase: "day_end", supplies: { coffee: 3, milk: 1, pastries: 5 },
    pendingSupplyPurchase: { coffee: 5, milk: 2, pastries: 3 } };
}
const plan = { type: "plan_recipe_supplies", productId: "cappuccino", portions: 4 } as const;

describe("recipe-based buying decisions", () => {
  it("replaces the whole basket with missing stock, not four extra portions", () => {
    const before = evening();
    const after = gameReducer(before, plan);
    expect(after.pendingSupplyPurchase).toEqual({ coffee: 1, milk: 3, pastries: 0 });
    expect(after.supplies).toEqual(before.supplies);
    expect(after.resources).toEqual(before.resources);
    expect(after.day).toBe(before.day);
    expect(gameReducer(after, plan)).toEqual(after);
  });
  it("uses tomorrow's unlocks and never today's temporary helper requirements", () => {
    const options = getRecipeRestockPlans(evening(), 4);
    expect(options.some(p => p.product.id === "kaffee-croissant")).toBe(true);
    expect(options.some(p => p.product.id === "handfilter")).toBe(false);
    expect(getRecipeRestockPlans(evening(3), 4).some(p => p.product.id === "handfilter")).toBe(true);
    const base = evening();
    const helped = { ...base, helperAssignment: { helperId: "nino" as const, taskId: "barista" as const, locked: true, dailyCost: 10, flavorLine: "", autonomyLevel: "learning" as const } };
    expect(getRecipeRestockPlans(helped, 4)).toEqual(options);
  });
  it("rejects invalid quantities, locked recipes, oversized targets and late-week plans", () => {
    const before = evening();
    for (const portions of [-1, 0, .5, NaN, Infinity, 13]) expect(gameReducer(before, { ...plan, portions })).toEqual(before);
    expect(gameReducer(before, { ...plan, productId: "handfilter" })).toEqual(before);
    expect(gameReducer(evening(3), { ...plan, productId: "handfilter", portions: 12 })).toEqual(evening(3));
    const last = { ...before, day: 7 as const };
    expect(gameReducer(last, plan)).toEqual(last);
    const open = { ...before, dayPhase: "open" as const };
    expect(gameReducer(open, plan)).toEqual(open);
  });
  it("keeps unaffordable plans visible, blocks purchase, then charges exactly once after adjustment", () => {
    const before = { ...evening(), resources: { ...evening().resources, money: 1 } };
    const planned = gameReducer(before, plan);
    expect(getRestockPreview(planned)).toMatchObject({ totalCost: 2, balanceAfter: -1, canAfford: false });
    const blocked = gameReducer(planned, { type: "confirm_supply_purchase" });
    expect(blocked.resources.money).toBe(1);
    expect(blocked.day).toBe(2);
    const reduced = gameReducer(blocked, { ...plan, portions: 2 });
    const purchased = gameReducer(reduced, { type: "confirm_supply_purchase" });
    expect(purchased.resources.money).toBeCloseTo(.6);
    expect(purchased.supplies).toEqual({ coffee: 3, milk: 2, pastries: 5 });
    expect(purchased.day).toBe(3);
    const repeated = gameReducer(purchased, { type: "confirm_supply_purchase" });
    expect(repeated.resources).toEqual(purchased.resources);
    expect(repeated.day).toBe(3);
  });
  it("uses an empty basket when the stock target is already covered", () => {
    const after = gameReducer(evening(), { ...plan, productId: "croissant", portions: 4 });
    expect(after.pendingSupplyPurchase).toEqual({ coffee: 0, milk: 0, pastries: 0 });
  });
  it("keeps the existing wage budget and purchase confirmation beside the optional planner", () => {
    const markup = renderToStaticMarkup(<RestockControls gameState={gameReducer(evening(), plan)}
      onSetSupplyPurchase={() => {}} onPlanRecipe={() => {}} onConfirmSupplyPurchase={() => {}} onSkipRestocking={() => {}} />);
    expect(markup).toContain("Plan stock by recipe");
    expect(markup).toContain("replace basket, 2 Asche");
    expect(markup).toContain("Jana");
    expect(markup).toContain("Restock · 2 Asche");
    expect(markup.match(/data-product="cappuccino"/g)).toHaveLength(1);
  });
});
