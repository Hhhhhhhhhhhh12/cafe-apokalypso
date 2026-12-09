import { getAvailableProducts, getExpectedProductIncome, getGuestForCustomer, getGuestRecovery, getGuestWantedProductId } from "./selectors";
import { canBaristaImproveDrink, canJanaClearTable, guestsCanWalkOut, getJanaTableCleanlinessGain, getServiceTableId, getIngredientRequirement, getMissingIngredients, PATIENCE_TICK, SUPPLY_UNIT_COSTS, TABLE_CLEANLINESS_GAIN } from "./management";
import type { ProductDefinition } from "../types/content";
import type { GameState, OperationPlan, TableId } from "../types/game";

export function getOperationPlan(state: GameState): OperationPlan {
  return state.dayManagement.operation ?? { priority: "care", reserve: 1, running: false,
    generation: 0, bonusDue: false,
    staffOrdersRemaining: state.helperAssignment && ["service", "counter", "barista"].includes(state.helperAssignment.taskId)
      ? Math.max(0, state.dayManagement.actionPointsRemaining + state.dayManagement.actionPointsSpent - (state.helperAssignment.taskId === "barista" ? 0 : 1)) : 0,
    served: 0, cleanups: 0, pauseReason: "" };
}

export function canRoutineClear(state: GameState): boolean {
  return state.helperAssignment?.locked === true && state.helperAssignment.helperId === "jana" &&
    state.helperAssignment.taskId === "cleaning" && state.dayManagement.helperAutonomousActions <= state.dayManagement.customersServed;
}

export function getContribution(state: GameState, product: ProductDefinition): number {
  const cost = (Object.keys(SUPPLY_UNIT_COSTS) as (keyof typeof SUPPLY_UNIT_COSTS)[])
    .reduce((sum, ingredient) => sum + getIngredientRequirement(product, ingredient, state.helperAssignment) * SUPPLY_UNIT_COSTS[ingredient], 0);
  return Math.round((getExpectedProductIncome(state, product) - cost) * 100) / 100;
}

/** Stock-supported portions, not a forecast of demand or shift sales. */
export function getHouseOffers(state: GameState) {
  return getAvailableProducts(state).map(product => {
    const requirements = (Object.keys(SUPPLY_UNIT_COSTS) as (keyof typeof SUPPLY_UNIT_COSTS)[])
      .map(ingredient => ({ ingredient, amount: getIngredientRequirement(product, ingredient, state.helperAssignment) }))
      .filter(item => item.amount > 0);
    const portions = requirements.length ? Math.min(...requirements.map(item => Math.floor(state.supplies[item.ingredient] / item.amount))) : 0;
    return { product, portions, contribution: getContribution(state, product), requirements,
      reputation: canBaristaImproveDrink(state, product) ? Math.min(1, 100 - state.resources.reputation) : 0 };
  });
}

export type OperationStep = { kind: "pause"; reason: string } |
  { kind: "clean"; tableId?: TableId; free: boolean; guest: string } |
  { kind: "serve"; product: ProductDefinition; free: boolean; guest: string; contribution: number; hearts: number };

/** A deterministic job proposal shared by preview and execution; no clock or writes. */
export function getOperationStep(state: GameState): OperationStep {
  const plan = getOperationPlan(state);
  if (state.day < 3 || state.dayPhase !== "open" || state.cafeClosed || state.demoComplete)
    return { kind: "pause", reason: "Open the café first." };
  if (state.equipment.machine < 1) return { kind: "pause", reason: "The counter needs a coffee machine." };
  const guest = getGuestForCustomer(state, state.dayManagement.customersServed + state.dayManagement.guestsLost);
  if (!guest) return { kind: "pause", reason: "No guest is waiting." };
  if (state.dayManagement.servedGuestIds?.includes(guest.id))
    return { kind: "pause", reason: "Today's waiting guests have been served. Finish your café work, then close." };
  const products = getAvailableProducts(state);
  const fixedRecipe = plan.priority === "cash" && plan.cashProductId;
  if (fixedRecipe && !products.some(product => product.id === fixedRecipe))
    return { kind: "pause", reason: "House recipe unavailable. Choose another offer." };
  const product = fixedRecipe ? products.find(product => product.id === fixedRecipe) : plan.priority === "cash"
    ? products.filter(p => getMissingIngredients(p, state.supplies, state.helperAssignment).length === 0)
      .sort((a, b) => getContribution(state, b) - getContribution(state, a))[0]
    : products.find(p => p.id === getGuestWantedProductId(state, guest)) ?? products[0];
  if (!product) return { kind: "pause", reason: "No recipe can be made. Restock at closing or finish the shift." };
  const missing = getMissingIngredients(product, state.supplies, state.helperAssignment);
  if (missing.length) return { kind: "pause", reason: `${guest.name}: ${product.name} needs ${missing.join(", ")}. Choose another priority, serve an alternative or close.` };
  const free = plan.bonusDue && (state.dayManagement.helperExtraOrdersRemaining > 0 || plan.staffOrdersRemaining > 0);
  const available = state.dayManagement.actionPointsRemaining - plan.reserve;
  if (!free && available <= 0) return { kind: "pause", reason: plan.reserve ? "Reserved time reached. Use it yourself or lower the reserve." : "Shift time used. Ready to close." };
  const targetTable = getServiceTableId(state, state.dayManagement.customersServed, guest.id);
  if (targetTable && state.dayManagement.dirtyTableIds.includes(targetTable) && canRoutineClear(state) && plan.priority === "cash") {
    return { kind: "clean", tableId: targetTable, free: true, guest: guest.name };
  }
  const recovery = getGuestRecovery(state, guest.id);
  if (plan.priority === "care" && recovery?.current === 1 && recovery.restored < 2 && recovery.tableId) {
    const dirty = state.dayManagement.dirtyTableIds.includes(recovery.tableId);
    const freeClean = dirty && (canJanaClearTable(state) || canRoutineClear(state));
    const cleanSteps = Math.max(dirty ? 1 : 0, Math.ceil(Math.max(0, 50 - state.resources.cleanliness) / TABLE_CLEANLINESS_GAIN));
    const paidCleanSteps = freeClean
      ? Math.ceil(Math.max(0, 50 - state.resources.cleanliness - getJanaTableCleanlinessGain(state)) / TABLE_CLEANLINESS_GAIN)
      : cleanSteps;
    // Never spend the last time on a place we cannot then serve; never clean a guest out of the queue.
    if (available < paidCleanSteps + (free ? 0 : 1) ||
      (guestsCanWalkOut(state.day) && state.dayManagement.currentGuestPatience <= paidCleanSteps * PATIENCE_TICK))
      return { kind: "pause", reason: `${guest.name} needs a clean place. Release reserved time, serve now or choose Cash.` };
    return { kind: "clean", tableId: dirty ? recovery.tableId : undefined, free: freeClean, guest: guest.name };
  }
  if (targetTable && state.dayManagement.dirtyTableIds.includes(targetTable) && canRoutineClear(state))
    return { kind: "clean", tableId: targetTable, free: true, guest: guest.name };
  return { kind: "serve", product, free, guest: guest.name,
    contribution: getContribution(state, product), hearts: recovery?.restored ?? 0 };
}
