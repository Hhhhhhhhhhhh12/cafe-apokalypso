import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../src/game/engine/gameState";
import { gameReducer } from "../src/game/engine/reducer";
import type { HelperTaskId } from "../src/game/types/game";

function openWithJana(taskId: HelperTaskId = "service") {
  const initial = createInitialGameState();
  const selected = gameReducer({
    ...initial,
    day: 3,
    dayPhase: "day_start",
    unlocks: { ...initial.unlocks, staff: true }
  }, { type: "select_helper", helperId: "jana", taskId });
  return gameReducer(selected, { type: "open_day" });
}

function runService(state: ReturnType<typeof openWithJana>) {
  return gameReducer(state, { type: "run_staff_service" });
}

describe("player-started counter service", () => {
  it("stops at the first new story beat and leaves the next order to a new start", () => {
    const opened = openWithJana();
    const paused = runService(opened);
    expect(paused.dayManagement.customersServed).toBe(1);
    expect(paused.dayManagement.helperExtraOrdersRemaining).toBe(1);
    expect(paused.pendingEvents).toContain("day-3-supply-tally");
    expect(paused.pendingEvents).not.toContain("day-3-guest-checks-in");
    expect(paused.statusMessage).toContain("Paused for a new story moment");

    const next = runService(paused);
    expect(next.dayManagement.customersServed).toBe(2);
    expect(next.pendingEvents).toContain("day-3-guest-checks-in");
  });

  it("serves two separate guest preferences, charges stock and credits the sales", () => {
    const before = runService(runService(openWithJana()));
    const after = runService(before);

    expect(after.dayManagement.customersServed - before.dayManagement.customersServed).toBe(2);
    expect(after.guestMemory["laptop-lukas"]?.lastServedProductId).toBe("filterkaffee");
    expect(after.guestMemory["cappuccino-christa"]?.lastServedProductId).toBe("cappuccino");
    expect(before.supplies.coffee - after.supplies.coffee).toBe(2);
    expect(after.resources.money).toBeGreaterThan(before.resources.money);
    expect(after.dayManagement.actionPointsSpent - before.dayManagement.actionPointsSpent).toBe(1);
    expect(after.dayManagement.helperExtraOrdersRemaining).toBe(0);
    expect(after.dayManagement.dayThreeObservations?.janaServed).toBe(true);
    expect(after.dayManagement.heartsRestored).toBeGreaterThan(before.dayManagement.heartsRestored ?? 0);
    expect(after.statusMessage).toContain("Lukas takes a sip");
    expect(after.statusMessage).toContain("Cappuccino and Filter Coffee");
  });

  it("keeps the first sale and pauses before charging for a second sale with missing stock", () => {
    const clearedStory = runService(runService(openWithJana()));
    const before = { ...clearedStory, supplies: { ...clearedStory.supplies, coffee: 1 } };
    const after = runService(before);

    expect(after.dayManagement.customersServed - before.dayManagement.customersServed).toBe(1);
    expect(after.dayManagement.actionPointsSpent - before.dayManagement.actionPointsSpent).toBe(1);
    expect(after.dayManagement.helperExtraOrdersRemaining).toBe(1);
    expect(after.supplies.coffee).toBe(0);
    expect(after.statusMessage).toContain("Paused before Laptop-Lukas’s Filter Coffee. No coffee.");

    const stillBlocked = runService(after);
    expect(stillBlocked.resources).toEqual(after.resources);
    expect(stillBlocked.dayManagement).toEqual(after.dayManagement);
  });

  it("requires an open shift, a counter assignment and a machine", () => {
    const ready = openWithJana();
    const cases = [
      openWithJana("cleaning"),
      { ...ready, dayPhase: "day_start" } as const,
      { ...ready, equipment: { ...ready.equipment, machine: 0 } }
    ];
    for (const before of cases) {
      const after = runService(before);
      expect(after.dayManagement).toEqual(before.dayManagement);
      expect(after.supplies).toEqual(before.supplies);
    }
  });

  it("stops after one sale when the second would exceed the remaining capacity", () => {
    const clearedStory = runService(runService(openWithJana()));
    const before = {
      ...clearedStory,
      dayManagement: {
        ...clearedStory.dayManagement,
        actionPointsRemaining: 1,
        helperExtraOrdersRemaining: 0
      }
    };
    const after = runService(before);
    expect(after.dayManagement.customersServed - before.dayManagement.customersServed).toBe(1);
    expect(after.dayManagement.actionPointsRemaining).toBe(0);
    expect(after.statusMessage).toContain("No actions left.");
  });
});
