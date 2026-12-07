import {
  daySevenHookLetter,
  weekOneDayModifiers,
  kassandraMessages,
  weekOneDays,
  weekOneEvents,
  weekOneGuests,
  weekOneProducts,
  weekOneStaffOptions
} from "../data";
import { DAY_ONE_FATOU_SERVED_FRAGMENT, dayTwoOpenerWithFatou } from "../data/days";
import {
  ACTION_BUDGET_BY_DAY,
  canJanaClearTable,
  TABLE_CLEANLINESS_GAIN,
  getJanaTableCleanlinessGain,
  applySupplyPurchase,
  getCleanlinessLabel,
  getEarnedPrice,
  getIngredientRequirement,
  getMissingIngredients,
  getPatienceLabelFromCounter,
  getHelperLabel,
  getHelperDailyCost,
  getProductById,
  getServiceTableId,
  getStressLabel,
  guestsCanWalkOut,
  PATIENCE_TICK,
  SUPPLY_CAPS,
  SUPPLY_UNIT_COSTS
} from "./management";
import type { GuestPatienceLabel } from "./management";
import { decorSlots, getDecorTier, getMaxDecorTier } from "../data/decor";
import { equipmentSlots, getEquipmentTier, getMaxEquipmentTier } from "../data/equipment";
import { getCurrentObjective, getObjectiveStatus } from "./objectives";
import type {
  DayDefinition,
  DayNumber,
  DayModifierDefinition,
  EventDefinition,
  GuestDefinition,
  GuestId,
  KassandraMessageDefinition,
  ProductDefinition,
  StaffOptionDefinition
} from "../types/content";
import type {
  DayActionId,
  DayShiftRating,
  DecorSlotId,
  EquipmentSlotId,
  GameState,
  IngredientKey,
  SupplyState,
  TableId
} from "../types/game";

export { getCurrentObjective, getObjectiveStatus };

export const requiredDayActionIds: readonly DayActionId[] = [
  "take_order",
  "prepare_drink",
  "clean_tables"
];

export function getCurrentDayDefinition(state: GameState): DayDefinition {
  return weekOneDays[state.day - 1];
}

export function getCurrentDayOpener(state: GameState): string {
  return state.day === 2 && state.run.memoryFragments.includes(DAY_ONE_FATOU_SERVED_FRAGMENT)
    ? dayTwoOpenerWithFatou
    : getCurrentDayDefinition(state).dayOpener;
}

export function getCurrentDayModifier(state: GameState): DayModifierDefinition {
  const modifierId = state.run.modifierIds[state.day - 1];
  const modifier =
    weekOneDayModifiers.find((candidate) => candidate.id === modifierId) ??
    weekOneDayModifiers.find((candidate) => candidate.day === state.day);

  return modifier ?? weekOneDayModifiers[0];
}

export function getAvailableProducts(state: GameState): readonly ProductDefinition[] {
  return weekOneProducts.filter((product) => product.firstDay <= state.day);
}

function getSellableProducts(state: GameState): readonly ProductDefinition[] {
  return getAvailableProducts(state).filter((product) =>
    getMissingIngredients(product, state.supplies, state.helperAssignment).length === 0
  );
}

export function canServeFromStock(state: GameState): boolean {
  return getSellableProducts(state).length > 0;
}

/** Estimate the first sale, using the reputation that applies at payment. */
export function getExpectedProductIncome(state: GameState, product: ProductDefinition, reputation = state.resources.reputation): number {
  const offerMultiplier = state.dayManagement.offerReviewed ? 1.1 : 1;
  return getEarnedPrice(product.basePrice * offerMultiplier, reputation);
}

export function getAvailableGuests(state: GameState): readonly GuestDefinition[] {
  const currentDay = getCurrentDayDefinition(state);
  const guestIds = new Set(currentDay.guestIds);

  return weekOneGuests.filter((guest) => guestIds.has(guest.id));
}

export function getCurrentDayEvents(state: GameState): readonly EventDefinition[] {
  const currentDay = getCurrentDayDefinition(state);
  const eventIds = new Set(currentDay.eventIds);

  return weekOneEvents.filter((event) => eventIds.has(event.id));
}

/**
 * Returns the EventDefinitions for all events that have fired today, in the
 * order they were queued in `state.pendingEvents`. Only includes events that
 * belong to the current day and are present in `weekOneEvents`. Unknown ids and
 * stale entries from previously saved day transitions are silently dropped.
 */
export function getTriggeredEvents(state: GameState): EventDefinition[] {
  const eventMap = new Map<string, EventDefinition>(
    weekOneEvents.map((event) => [event.id, event] as [string, EventDefinition])
  );
  return state.pendingEvents
    .map((id) => eventMap.get(id))
    .filter((event): event is EventDefinition => event !== undefined && event.day === state.day);
}

/**
 * Player-facing narrative event cards for the current day.
 * Process/structural beats (tone "normal") are authoring metadata, not story
 * moments. "Closing" kicker events only appear after the day has ended.
 * Events tied to specific guests only surface once at least one guest has
 * been served today (coarse proxy for "the guest has appeared").
 */
export function getNarrativeEventCards(
  state: GameState
): readonly EventDefinition[] {
  const isClosing = state.dayPhase === "day_end";
  const anyGuestServed = state.dayManagement.customersServed > 0;

  return getCurrentDayEvents(state).filter((event) => {
    if (event.tone === "normal" || event.id === "day-1-first-cup") return false;
    if (event.id === "day-5-wet-table-jana" && !state.pendingEvents.includes(event.id)) return false;
    if (event.kicker === "Closing" && !isClosing) return false;
    if (event.relatedGuestIds && event.relatedGuestIds.length > 0 && !anyGuestServed) return false;
    return true;
  });
}

/**
 * Deterministically selects the serve line for the customer at the given
 * zero-based index within the current day. Strange guests are preferred once
 * three customers have already been served (customerIndex >= 3), so the
 * subtly-strange regulars reliably get a serve-line moment on their days.
 * No randomness is used.
 */
export function getServeLineForCustomer(
  state: GameState,
  customerIndex: number
): string {
  const guest = getGuestForCustomer(state, customerIndex);

  return guest?.serveLine ?? "The order is served.";
}

export function getGuestForCustomer(
  state: GameState,
  customerIndex: number
): GuestDefinition | undefined {
  const index = Math.max(0, Math.floor(customerIndex));
  const currentDay = getCurrentDayDefinition(state);
  const guestsById = new Map<GuestId, GuestDefinition>(
    weekOneGuests.map((guest) => [guest.id, guest] as [GuestId, GuestDefinition])
  );
  const dayGuests = currentDay.guestIds
    .map((id) => guestsById.get(id))
    .filter((guest): guest is GuestDefinition => Boolean(guest));

  if (dayGuests.length === 0) {
    return undefined;
  }

  const normalPool = dayGuests.filter((guest) => guest.category === "normal");
  const strangePool = dayGuests.filter(
    (guest) => guest.category === "subtly_strange"
  );

  // Keep the established first strange arrival, then admit the rest of the
  // day's real roster. No infinitely repeating Grau/Meda queue.
  const queue = [...normalPool.slice(0, 3), ...strangePool, ...normalPool.slice(3)];
  return queue[index];
}

export interface NextGuestPreview {
  name: string;
  /** In-world order or remark shown before serving. */
  orderLine: string;
  /** Behavioral cue that teaches preference without a tutorial panel. */
  learningCue: string | null;
  /** Name of a product this guest particularly values, if any (a light hint). */
  wants: string | null;
  recovery: ReturnType<typeof getGuestRecovery>;
}

const arrivingHearts: Partial<Record<GuestId, 1 | 2>> = {
  "laptop-lukas": 1,
  "lieferfahrer-cem": 2,
  "nachbarin-mira": 1,
  "herr-grau": 2,
  meda: 1,
  "frau-roter-regenschirm": 1
};

/** Service history, not the current queue: a helper can restore more than one visitor. */
export function getRecoveredGuestNames(state: GameState): string[] {
  if (state.day < 2) return [];
  return getServedGuestIds(state)
    .filter(id => arrivingHearts[id] !== undefined)
    .flatMap(id => {
      const guest = weekOneGuests.find(entry => entry.id === id);
      return guest ? [guest.name] : [];
    });
}

export function getGuestRecovery(state: GameState, guestId: GuestId) {
  const current = arrivingHearts[guestId];
  if (state.day < 2 || current === undefined) return null;
  const tableId = getServiceTableId(state, state.dayManagement.customersServed, guestId);
  const cleanSeat = tableId !== null && state.resources.cleanliness >= 50 &&
    !state.dayManagement.dirtyTableIds.includes(tableId);
  return { current, restored: Math.min(3 - current, cleanSeat ? 2 : 1), tableId };
}

/** Highlight only a single wipe that leaves this guest available to heal. */
export function canImproveRecoveryByCleaning(state: GameState, tableId: TableId): boolean {
  const recovery = getNextGuestPreview(state)?.recovery;
  if (!recovery || recovery.current !== 1 || recovery.restored !== 1 || !recovery.tableId ||
      !state.dayManagement.dirtyTableIds.includes(tableId) || !canServeFromStock(state)) return false;
  const jana = canJanaClearTable(state);
  if (state.dayManagement.actionPointsRemaining < (jana ? 1 : 2) ||
      (!jana && getGuestPatienceState(state)?.critical)) return false;
  const gain = jana ? getJanaTableCleanlinessGain(state) : TABLE_CLEANLINESS_GAIN;
  return state.resources.cleanliness + gain >= 50 &&
    (recovery.tableId === tableId || !state.dayManagement.dirtyTableIds.includes(recovery.tableId));
}

export function getManualWipeResearch(state: GameState, tableId: TableId): number {
  if (state.dayPhase !== "open" || state.equipment.seating < 1 ||
      !state.dayManagement.dirtyTableIds.includes(tableId) ||
      !hasActionCapacity(state) || canJanaClearTable(state)) return 0;
  return canImproveRecoveryByCleaning(state, tableId) ? 2 : 1;
}

/** Room upkeep costs an action even with Jana; leave time to serve the same guest. */
export function canImproveRecoveryByTidying(state: GameState): boolean {
  const recovery = getNextGuestPreview(state)?.recovery;
  return Boolean(recovery?.current === 1 && recovery.restored === 1 && recovery.tableId &&
    state.dayManagement.dirtyTableIds.length === 0 &&
    state.resources.cleanliness + TABLE_CLEANLINESS_GAIN >= 50 &&
    state.dayManagement.actionPointsRemaining >= 2 &&
    !getGuestPatienceState(state)?.critical && canServeFromStock(state));
}

/**
 * A subtle preview of the next guest the queue will serve, so the player can
 * choose a drink with some foresight. Deterministic — uses the same guest
 * selection as the serve flow. Returns null when the café is not actively open.
 */
export function hasPendingOperationBonus(state: GameState): boolean {
  return Boolean(state.dayManagement.operation?.bonusDue && (state.dayManagement.helperExtraOrdersRemaining > 0 || state.dayManagement.operation.staffOrdersRemaining > 0));
}

export function getNextGuestPreview(state: GameState): NextGuestPreview | null {
  if (state.dayPhase !== "open" || (state.dayManagement.actionPointsRemaining <= 0 && !hasPendingOperationBonus(state))) {
    return null;
  }

  const queuePos = state.dayManagement.customersServed + state.dayManagement.guestsLost;
  const guest = getGuestForCustomer(state, queuePos);
  if (!guest) {
    return null;
  }

  const wantedProductId = getGuestWantedProductId(state, guest);
  const knownPreferenceId = state.guestMemory[guest.id]?.knownPreferenceId;
  const knownProductName = knownPreferenceId ? getProductById(knownPreferenceId).name : null;

  return {
    name: guest.name,
    orderLine: state.day === 2 && guest.id === "laptop-lukas"
      ? "Filter coffee, please. The last checkpoint didn’t save."
      : guest.orderLine ?? guest.sampleLines[0] ?? "",
    learningCue: knownProductName
      ? `You remember: ${guest.name} tends toward ${knownProductName}.`
      : guest.learningCue ?? getCurrentDayModifier(state).learningHint,
    wants: wantedProductId ? getProductById(wantedProductId).name : null,
    recovery: getGuestRecovery(state, guest.id)
  };
}

export function getGuestWantedProductId(state: GameState, guest: GuestDefinition) {
  return state.guestMemory[guest.id]?.knownPreferenceId ??
    guest.preferredProductId ?? guest.appreciatedProductIds?.[0];
}

export function canAccessBrewGroup(state: GameState): boolean {
  return state.day >= 4 && state.dayPhase === "open" && state.equipment.machine > 0 &&
    !state.cafeClosed && !state.demoComplete;
}

export function hasSecondBrewGroup(state: GameState): boolean {
  return state.eventHistory.includes("day-4-second-brew-group");
}

export function getDoubleEspressoOption(state: GameState) {
  const beans = 2 * (getProductById("espresso").ingredients.coffee ?? 0);
  const nextPosition = state.dayManagement.customersServed + state.dayManagement.guestsLost;
  const nextGuest = getGuestForCustomer(state, nextPosition);
  const followingGuest = getGuestForCustomer(state, nextPosition + 1);
  const wanted = followingGuest && getGuestWantedProductId(state, followingGuest);
  const unavailable = !canAccessBrewGroup(state) || !hasSecondBrewGroup(state)
    ? "Install the second brew group first."
    : state.dayManagement.doubleEspressoServed
      ? "Already used this shift."
      : state.supplies.coffee < beans
        ? `Needs ${beans} coffee beans in stock.`
        : !hasActionCapacity(state)
          ? "No actions left this shift."
          : !followingGuest || !nextGuest || followingGuest.id === nextGuest.id
            ? "Two guests must be waiting."
            : null;

  return {
    beans,
    unavailable,
    followingGuest: followingGuest?.name,
    followingOrder: wanted ? getProductById(wanted).name : null
  };
}

/**
 * The line KASSANDRA speaks when consulted. Deterministically drawn from the
 * messages unlocked by the current day, varied by how far into the day it is,
 * so repeated days surface different (and, by Day 7, more ominous) lines.
 */
export function getKassandraConsultLine(state: GameState): string {
  const pool = kassandraMessages.filter((message) => message.day <= state.day);
  if (pool.length === 0) {
    return "KASSANDRA hums, then says nothing it is willing to put in writing.";
  }
  const index = state.dayManagement.customersServed % pool.length;
  return pool[index].text;
}

export function getVisibleKassandraMessages(
  state: GameState
): readonly KassandraMessageDefinition[] {
  if (!state.kassandraInstalled || state.day < 6) {
    return [];
  }

  return kassandraMessages.filter((message) => message.day <= state.day);
}

export function canUseKassandra(state: GameState): boolean {
  return state.day >= 6 && state.kassandraInstalled && state.unlocks.kassandra &&
    state.dayPhase === "open" && !state.cafeClosed && !state.demoComplete;
}

export function isEarlyKassandraConsult(state: GameState): boolean {
  return getCurrentDayModifier(state).id === "forecast-static" && state.dayManagement.customersServed === 0;
}

/** Forecast the next two orders from the current queue and stock. */
function getKassandraStockForecast(state: GameState) {
  const { customersServed, guestsLost } = state.dayManagement;
  const projectedStock = { ...state.supplies };
  const ingredients = ["coffee", "milk", "pastries"] as const;
  const shortages = new Set<IngredientKey>();
  const orders: string[] = [];

  for (let offset = 0; offset < 2; offset += 1) {
    const guest = getGuestForCustomer(state, customersServed + guestsLost + offset);
    const preference = guest && getGuestWantedProductId(state, guest);
    const product = getAvailableProducts(state).find(entry => entry.id === preference);
    if (!product) continue;
    orders.push(product.name);
    for (const ingredient of ingredients) {
      projectedStock[ingredient] -= getIngredientRequirement(product, ingredient, state.helperAssignment);
      if (projectedStock[ingredient] < 0) shortages.add(ingredient);
    }
  }

  return { orders, shortages: [...shortages] };
}

/** A coarse value cue; concrete orders and ingredients remain on the paid receipt. */
export function getKassandraConsultValue(state: GameState): "stock-risk" | "covered" | "no-orders" {
  const afterWait = getGuestPatienceState(state)?.critical
    ? { ...state, dayManagement: { ...state.dayManagement, guestsLost: state.dayManagement.guestsLost + 1 } }
    : state;
  const { orders, shortages } = getKassandraStockForecast(afterWait);
  return orders.length === 0 ? "no-orders" : shortages.length > 0 ? "stock-risk" : "covered";
}

export function getKassandraReceipt(state: GameState): string[] {
  const { orders, shortages } = getKassandraStockForecast(state);
  return [
    orders.length > 0 ? `Next orders: ${orders.join(" → ")}` : "No order forecast.",
    shortages.length > 0 ? `Short on: ${shortages.map(getIngredientLabel).join(", ")}` : "Stock covers these orders.",
    getKassandraConsultLine(state)
  ];
}

export function getVisibleStaffOptions(
  state: GameState
): readonly StaffOptionDefinition[] {
  if (!state.unlocks.staff || state.day < 3) {
    return [];
  }

  return weekOneStaffOptions.filter((staffOption) =>
    staffOption.unlockDay <= state.day &&
    (state.day !== 3 || staffOption.id === "jana" || staffOption.id === state.helperAssignment?.helperId)
  );
}

export interface DioramaGuestVisibility {
  cem: boolean;
  mira: boolean;
  lukas: boolean;
  christa: boolean;
  bohn: boolean;
  strange: boolean;
  nele: boolean;
  meda: boolean;
  roterRegenschirm: boolean;
  fatou: boolean;
}

/** Recover only an unambiguous served prefix for pre-history saves. */
export function getServedGuestIds(state: GameState): readonly GuestId[] {
  const { customersServed, guestsLost, servedGuestIds } = state.dayManagement;
  if (servedGuestIds) return servedGuestIds;
  if (guestsLost > 0) return [];
  return Array.from({ length: customersServed }, (_, index) => getGuestForCustomer(state, index)?.id)
    .filter((id): id is GuestId => id !== undefined);
}

export function getDioramaGuestVisibility(
  state: GameState
): DioramaGuestVisibility {
  const servedIds = new Set(getServedGuestIds(state));
  const eligibleIds = new Set(getAvailableGuests(state)
    .filter((guest) => guest.firstDay <= state.day)
    .map((guest) => guest.id));
  const seated = (id: GuestId) => state.equipment.seating >= 1 &&
    eligibleIds.has(id) && servedIds.has(id);

  return {
    cem: seated("lieferfahrer-cem"),
    mira: seated("nachbarin-mira"),
    lukas: seated("laptop-lukas"),
    christa: seated("cappuccino-christa"),
    bohn: seated("herr-bohn"),
    strange: seated("herr-grau"),
    nele: seated("freelancerin-nele"),
    meda: seated("meda"),
    roterRegenschirm: seated("frau-roter-regenschirm"),
    fatou: seated("pendlerin-fatou")
  };
}

export function isDaySevenLetterDelivered(state: GameState): boolean {
  return state.day === 7 && state.dayPhase === "day_end" && state.demoComplete && state.weirdnessVisible;
}

export function getVisibleDaySevenLetter(state: GameState): string | null {
  return isDaySevenLetterDelivered(state) && state.daySevenLetterOpened ? daySevenHookLetter.body : null;
}

export function isDaySevenRush(state: GameState): boolean {
  return state.day === 7 && state.dayPhase === "open" &&
    state.dayManagement.customersServed + state.dayManagement.guestsLost >= 3;
}

/** The same empty-till guidance is used after actions and after loading a save. */
export function getMoneyRecoveryWarning(state: GameState): string | null {
  if (state.cafeClosed || state.demoComplete) {
    return null;
  }

  const rescueShift = state.moneyZeroStreak > 0 &&
    (state.dayPhase === "open" || state.dayPhase === "day_start");
  if (state.resources.money > 0 && !rescueShift) {
    return null;
  }
  const emptyTillPrefix = state.resources.money <= 0 ? "The till is empty. " : "";

  if (state.day === 7) {
    return rescueShift
      ? `${emptyTillPrefix}This is your rescue shift: finish with money left after costs to keep the café open. The demo ends after Day 7.`
      : "The till is empty. Orders from existing stock can still earn money before closing. The demo ends after Day 7.";
  }

  if (state.dayPhase === "day_end") {
    return "The till is empty. Tomorrow is your rescue shift: finish it with money left after costs to keep the café open.";
  }

  return rescueShift
    ? `${emptyTillPrefix}This is your rescue shift: finish today with money left after costs to keep the café open.`
    : "The till is empty. Orders from existing stock can rebuild it. Closing with 0 Asche gives you one rescue shift tomorrow.";
}

export function canCompleteCurrentDay(state: GameState): boolean {
  if (state.cafeClosed || state.demoComplete || state.dayPhase !== "open") {
    return false;
  }

  // When all action points are spent, the day can always be closed —
  // this prevents soft-locks (no supplies, no cleaning, etc.).
  // Any missing tasks (cleaning, serving) apply penalties in applyDayEndConsequences.
  // An empty till also permits closing with no orders or supplies left.
  if (state.dayManagement.actionPointsRemaining <= 0 || state.resources.money <= 0 || !canServeFromStock(state)) {
    return true;
  }

  // While actions remain, require at least one served customer before closing.
  return (
    state.dayManagement.customersServed > 0 &&
    state.completedActions.includes("take_order")
  );
}

export function getMissingRequiredActions(state: GameState): readonly DayActionId[] {
  const missingActions: DayActionId[] = [];

  if (
    state.dayManagement.customersServed <= 0 ||
    !state.completedActions.includes("take_order")
  ) {
    missingActions.push("take_order");
  }

  // clean_tables is no longer a hard requirement — skipping it applies a penalty at day end.

  return missingActions;
}

/** Which open-day action a first-week coach nudge points at, if any. */
export type DayCoachTarget = "serve" | "clean" | "offer" | null;

export interface DayCoachHint {
  text: string;
  target: DayCoachTarget;
}

/**
 * Tutorial-less onboarding for the first three days (#PHASE3). Returns a single
 * contextual nudge derived from current open-day progress, or null once the
 * hand-holding window is over (day > 3), the café is not open, or no action
 * capacity remains (the close-day hint covers that case). The `target` lets the
 * action panel pulse the relevant button without a separate tutorial overlay.
 */
export function getDayCoachHint(state: GameState): DayCoachHint | null {
  if (state.dayPhase !== "open" || state.day > 3) {
    return null;
  }
  if (state.dayManagement.actionPointsRemaining <= 0) {
    return null;
  }

  const served = state.dayManagement.customersServed;
  const cleaned = state.completedActions.includes("clean_tables");
  const helperCleans =
    state.helperAssignment?.helperId === "jana" &&
    (state.helperAssignment.taskId === "cleaning" ||
      state.helperAssignment.taskId === "service");
  const roomCared = cleaned || helperCleans;

  if (state.day === 1) {
    if (served === 0) {
      return { text: "First shift: choose a product to serve the guest in line.", target: "serve" };
    }
    if (served < 2) {
      return { text: "Serve one more guest — today's objective asks for two before you close.", target: "serve" };
    }
    if (!roomCared) {
      return { text: "Wipe the tables before locking up, or reputation takes a small hit.", target: "clean" };
    }
    return { text: "First shift handled. Close the day whenever you're ready.", target: null };
  }

  if (state.day === 2) {
    if (served === 0) {
      return { text: "The regulars are back. Serve the morning crowd and keep an eye on stress.", target: "serve" };
    }
    if (!roomCared && served >= 2) {
      return { text: "A quick clean now keeps the room calm and stress down.", target: "clean" };
    }
    return null;
  }

  return served === 0
    ? { text: "Check the guest's order against what's in stock.", target: "serve" }
    : null;
}

/**
 * A short, cozy narrative recap of the closed day, composed deterministically
 * from the day summary. Voice over numbers (the figures sit in the list below).
 * Carries a light "the ledger remembers" save-point hint (see #55); Day 7 reads
 * a touch heavier. Returns "" when there is no day summary.
 */
export function getDayEndRecapLine(state: GameState): string {
  const summary = state.daySummary;
  if (!summary) {
    return "";
  }

  const ratingSentence: Record<DayShiftRating, string> = {
    "Calm Shift":
      "A quiet day. The regulars came, drank, and went back to wherever regulars go.",
    "Busy Shift":
      "A full day. You kept up — mostly. The queue thinned out before the light did.",
    "Messy but Profitable":
      "The till is heavier than the café is tidy. The tables can wait until tomorrow. Probably.",
    "Barely Held Together":
      "You held the day together with both hands and a damp cloth. It mostly worked."
  };

  const reputationClause =
    summary.reputationDelta > 0
      ? "Word of the café travelled a little further."
      : summary.reputationDelta < 0
        ? "The café's standing took a small dent."
        : "";

  const ledgerClause =
    state.day >= 7
      ? "You close the ledger. For a moment the pages feel heavier than one week should weigh."
      : "You close the ledger; the café remembers the day so you don't have to.";

  return [ratingSentence[summary.rating], reputationClause, ledgerClause]
    .filter((part) => part.length > 0)
    .join(" ");
}

export interface DecorUpgradeOption {
  id: DecorSlotId;
  label: string;
  currentTierName: string;
  /** The next purchasable tier, or null when the slot is maxed. */
  next: {
    name: string;
    cost: number;
    reputationBonus: number;
    dailyCleanBonus: number;
    dailyRepBonus: number;
    affordable: boolean;
  } | null;
}

/** Décor shop rows for the day-end review: current look + the next upgrade. */
export function getDecorUpgradeOptions(state: GameState): DecorUpgradeOption[] {
  return decorSlots.filter((slot) => slot.id !== "clock" || state.equipment.clock >= 1).map((slot) => {
    const currentTier = state.decor[slot.id];
    const currentTierName =
      getDecorTier(slot.id, currentTier)?.name ?? slot.tiers[0].name;
    const nextTierDef = getDecorTier(slot.id, currentTier + 1);

    return {
      id: slot.id,
      label: slot.label,
      currentTierName,
      next:
        nextTierDef && currentTier < getMaxDecorTier(slot.id)
          ? {
              name: nextTierDef.name,
              cost: nextTierDef.cost,
              reputationBonus: nextTierDef.reputationBonus,
              dailyCleanBonus: nextTierDef.dailyCleanBonus,
              dailyRepBonus: nextTierDef.dailyRepBonus,
              affordable: nextTierDef.cost <= state.resources.money
            }
          : null
    };
  });
}

export interface EquipmentShopOption {
  id: EquipmentSlotId;
  label: string;
  /** Owned-tier name, or the "empty" hint while the slot is still unowned (tier 0). */
  currentTierName: string;
  /** True while nothing is owned yet (tier 0) — used to nudge the required machine purchase. */
  unowned: boolean;
  /** The next purchasable tier, or null when the slot is maxed. */
  next: {
    name: string;
    cost: number;
    reputationBonus: number;
    dailyRepBonus: number;
    affordable: boolean;
  } | null;
}

/** Equipment shop rows for the setup phase and the day-end review. */
export function getEquipmentShopOptions(state: GameState): EquipmentShopOption[] {
  return equipmentSlots
    .filter((slot) => !(state.dayPhase === "setup" && slot.id === "register"))
    .map((slot) => {
      const currentTier = state.equipment[slot.id];
      const currentTierDef = getEquipmentTier(slot.id, currentTier);
      const nextTierDef = getEquipmentTier(slot.id, currentTier + 1);

      return {
        id: slot.id,
        label: slot.label,
        currentTierName:
          currentTier <= 0 ? slot.emptyHint : currentTierDef?.name ?? slot.emptyHint,
        unowned: currentTier <= 0,
        next:
          nextTierDef && currentTier < getMaxEquipmentTier(slot.id)
            ? {
                name: nextTierDef.name,
                cost: nextTierDef.cost,
                reputationBonus: nextTierDef.reputationBonus,
                dailyRepBonus: nextTierDef.dailyRepBonus,
                affordable: nextTierDef.cost <= state.resources.money
              }
            : null
      };
    });
}

export function getManagementHudLabels(state: GameState) {
  return {
    cleanliness: getCleanlinessLabel(state.resources.cleanliness),
    stress: getStressLabel(state.resources.stress),
    reputation: getReputationLabel(state.resources.reputation),
    helper: getHelperLabel(state.helperAssignment),
    actionCapacity: `${state.dayManagement.actionPointsRemaining}/${ACTION_BUDGET_BY_DAY[state.day]} actions left`
  };
}

export function hasActionCapacity(state: GameState): boolean {
  return state.dayManagement.actionPointsRemaining > 0;
}

export function getRestockPreview(state: GameState) {
  const totalCost = getSupplyPurchaseCost(state.pendingSupplyPurchase);
  const nextShift = {
    ...state,
    day: Math.min(state.day + 1, 7) as DayNumber,
    helperAssignment: null
  };

  return {
    totalCost,
    balanceAfter: Math.round((state.resources.money - totalCost) * 100) / 100,
    canAfford: totalCost <= state.resources.money,
    sellableTomorrow: getSellableProducts({
      ...nextShift,
      supplies: applySupplyPurchase(state.supplies, state.pendingSupplyPurchase)
    }),
    canServeWithoutRestock: canServeFromStock(nextShift),
    maxPurchase: {
      coffee: SUPPLY_CAPS.coffee - state.supplies.coffee,
      milk: SUPPLY_CAPS.milk - state.supplies.milk,
      pastries: SUPPLY_CAPS.pastries - state.supplies.pastries
    } satisfies SupplyState
  };
}

/** Recipe targets describe total stock after shopping, never predicted demand. */
export function getRecipeRestockPlans(state: GameState, portions: number) {
  if (state.dayPhase !== "day_end" || state.day >= 7 || state.demoComplete || state.cafeClosed ||
    !Number.isInteger(portions) || portions < 1 || portions > 12) return [];
  const tomorrow = { ...state, day: (state.day + 1) as DayNumber, helperAssignment: null };
  return getAvailableProducts(tomorrow).map(product => {
    const purchase: SupplyState = { coffee: 0, milk: 0, pastries: 0 };
    let withinCapacity = true;
    for (const ingredient of Object.keys(purchase) as IngredientKey[]) {
      const target = portions * getIngredientRequirement(product, ingredient, null);
      if (target > SUPPLY_CAPS[ingredient]) withinCapacity = false;
      purchase[ingredient] = Math.max(0, target - state.supplies[ingredient]);
    }
    const totalCost = getSupplyPurchaseCost(purchase);
    return { product, portions, purchase, withinCapacity, totalCost,
      balanceAfter: Math.round((state.resources.money - totalCost) * 100) / 100 };
  });
}

export function getShiftActionBudget(state: GameState): number {
  const { actionPointsRemaining, actionPointsSpent } = state.dayManagement;
  return actionPointsRemaining + actionPointsSpent;
}

export function getSupplyPurchaseCost(purchase: SupplyState): number {
  return Math.round(
    (purchase.coffee * SUPPLY_UNIT_COSTS.coffee +
      purchase.milk * SUPPLY_UNIT_COSTS.milk +
      purchase.pastries * SUPPLY_UNIT_COSTS.pastries) *
      100
  ) / 100;
}

export function getIngredientLabel(ingredient: IngredientKey): string {
  const labels: Record<IngredientKey, string> = {
    coffee: "Coffee beans",
    milk: "Milk",
    pastries: "Pastries"
  };

  return labels[ingredient];
}

function getReputationLabel(reputation: number): string {
  if (reputation >= 75) {
    return "excellent";
  }
  if (reputation >= 35) {
    return "stable";
  }
  if (reputation >= 10) {
    return "building";
  }
  return "fragile";
}

export interface GuestPatienceState {
  patience: number;
  max: number;
  label: GuestPatienceLabel;
  /** True once walkouts are active and patience is critically low (< 34 %). */
  critical: boolean;
  /** True when cleanliness < 50 reduced this guest's starting patience by one tick. */
  messyPenalty: boolean;
}

/**
 * Current patience state for the guest at the counter.
 * Returns null when the café is closed, in day_start phase, or no guest is queued.
 */
export function getGuestPatienceState(state: GameState): GuestPatienceState | null {
  if (state.dayPhase !== "open" || state.dayManagement.currentGuestPatienceMax === 0) {
    return null;
  }
  const { currentGuestPatience: patience, currentGuestPatienceMax: max, actionsWithoutServing } = state.dayManagement;
  // Use the actual arrival budget after any room or rush penalties.
  const totalTicks = max > 0 ? Math.round(max / PATIENCE_TICK) : 0;
  const label = getPatienceLabelFromCounter(actionsWithoutServing, totalTicks);
  const critical = guestsCanWalkOut(state.day) && patience <= PATIENCE_TICK;
  const messyPenalty = state.resources.cleanliness < 50;
  return { patience, max, label, critical, messyPenalty };
}

export function getTomorrowHelperBudget(state: GameState, balanceAfterRestock: number) {
  if (state.dayPhase !== "day_end" || state.demoComplete || state.day >= 7) {
    return null;
  }

  const nextDay = (state.day + 1) as GameState["day"];
  let cheapest: { name: string; fee: number } | null = null;
  for (const helper of weekOneStaffOptions) {
    if (helper.unlockDay > nextDay || (nextDay === 3 && helper.id !== "jana")) continue;
    const fee = getHelperDailyCost(helper.id, nextDay);
    if (!cheapest || fee < cheapest.fee) {
      cheapest = { name: helper.name, fee };
    }
  }

  return cheapest && {
    ...cheapest,
    balanceAfterHiring: Math.round((balanceAfterRestock - cheapest.fee) * 100) / 100
  };
}


export function hasAssignedCounterStaff(state: GameState): boolean {
  const assignment = state.helperAssignment;
  return Boolean(assignment?.locked && (assignment.taskId === "service" || assignment.taskId === "counter"));
}
