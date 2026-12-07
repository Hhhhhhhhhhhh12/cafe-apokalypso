import { describe, expect, it } from "vitest";

import {
  getManagementHudLabels,
  getNarrativeEventCards,
  getNextGuestPreview,
  getGuestForCustomer,
  getServeLineForCustomer,
  getVisibleDaySevenLetter
} from "../src/game/engine/selectors";
import { gameReducer } from "../src/game/engine/reducer";
import { createInitialGameState } from "../src/game/engine/gameState";
import { weekOneDays, weekOneEvents, weekOneGuests } from "../src/game/data";
import type { DayDefinition, DayNumber, GuestDefinition } from "../src/game/types/content";
import type { GameState } from "../src/game/types/game";

function stateForDay(day: DayNumber, overrides: Partial<GameState> = {}): GameState {
  return { ...createInitialGameState(), day, ...overrides };
}

describe("guest serve lines", () => {
  it("introduces Nele as the second Day 2 guest, never on Day 1", () => {
    for (let index = 0; index < 12; index += 1) {
      expect(getGuestForCustomer(stateForDay(1), index)?.id).not.toBe("freelancerin-nele");
    }
    expect(getGuestForCustomer(stateForDay(2), 1)?.id).toBe("freelancerin-nele");
    expect(getGuestForCustomer(stateForDay(2), 2)?.id).toBe("laptop-lukas");
    const dayThreeGuests = Array.from({ length: 8 }, (_, index) =>
      getGuestForCustomer(stateForDay(3), index)?.id
    );
    expect(dayThreeGuests).toContain("freelancerin-nele");
  });

  it("returns the served guest's narrative serve line, not developer copy", () => {
    const line = getServeLineForCustomer(stateForDay(1), 0);
    const kemal = weekOneGuests.find((guest) => guest.id === "pendler-kemal");

    expect(line).toBe(kemal?.serveLine);
    expect(line).not.toContain("Supplies, cleanliness, money, and stress");
  });

  it("every week-one guest has a serve line distinct from its sample lines", () => {
    for (const guest of weekOneGuests) {
      expect(guest.serveLine.length).toBeGreaterThan(0);
      expect(guest.sampleLines).not.toContain(guest.serveLine);
    }
  });

  it("gives every week-one guest in-world order and learning cues", () => {
    for (const guest of weekOneGuests as readonly GuestDefinition[]) {
      expect(guest.orderLine?.length ?? 0).toBeGreaterThan(0);
      expect(guest.learningCue?.length ?? 0).toBeGreaterThan(0);
    }

    const preview = getNextGuestPreview(stateForDay(1));
    expect(preview?.orderLine).toContain("Filter coffee");
    expect(preview?.learningCue).toContain("Kemal");
    expect(preview?.wants).toBe("Filter Coffee");
  });

  it("prefers strange guests once three customers have been served", () => {
    const dayFour = stateForDay(4);
    const herrGrau = weekOneGuests.find((guest) => guest.id === "herr-grau");

    // First three customers stay in the normal pool.
    expect(getServeLineForCustomer(dayFour, 0)).not.toBe(herrGrau?.serveLine);
    expect(getServeLineForCustomer(dayFour, 1)).not.toBe(herrGrau?.serveLine);
    expect(getServeLineForCustomer(dayFour, 2)).not.toBe(herrGrau?.serveLine);

    // The fourth served customer (index 3) prefers the strange subset.
    expect(getServeLineForCustomer(dayFour, 3)).toBe(herrGrau?.serveLine);
  });

  it("serves Kemal, Paula and Fatou as distinct Day-1 guests", () => {
    const dayOne = stateForDay(1);
    const kemal = weekOneGuests.find((guest) => guest.id === "pendler-kemal");
    const fatou = weekOneGuests.find((guest) => guest.id === "pendlerin-fatou");
    const paula = weekOneGuests.find((guest) => guest.id === "pendlerin-paula");
    const nele = weekOneGuests.find((guest) => guest.id === "freelancerin-nele");

    expect(getServeLineForCustomer(dayOne, 0)).toBe(kemal?.serveLine);
    expect(getServeLineForCustomer(dayOne, 1)).toBe(paula?.serveLine);
    expect(getServeLineForCustomer(dayOne, 2)).toBe(fatou?.serveLine);
    expect(getServeLineForCustomer(dayOne, 0)).not.toBe(
      getServeLineForCustomer(dayOne, 1)
    );
    expect(getServeLineForCustomer(dayOne, 5)).toBe("The order is served.");
    expect(getServeLineForCustomer(dayOne, 5)).not.toBe(nele?.serveLine);
  });
});

describe("serve flow status message", () => {
  it("sets the status message to the served guest's serve line", () => {
    const next = gameReducer(stateForDay(1), { type: "take_order" });
    const kemal = weekOneGuests.find((guest) => guest.id === "pendler-kemal");

    expect(next.statusMessage).toContain(kemal?.serveLine ?? "__missing__");
    expect(next.statusMessage).not.toContain(
      "Supplies, cleanliness, money, and stress have been updated"
    );
  });
});

describe("day openers and unlock messages", () => {
  it("provides a non-empty day opener for every day 1-7", () => {
    for (const day of weekOneDays) {
      expect(day.dayOpener.trim().length).toBeGreaterThan(0);
    }
  });

  it("provides unlock messages for days 3-6 only", () => {
    const withUnlock = (weekOneDays as readonly DayDefinition[])
      .filter((day) => Boolean(day.unlockMessage))
      .map((day) => day.day);

    expect(withUnlock).toEqual([3, 4, 5, 6]);
  });
});

describe("narrative event cards", () => {
  it("excludes the structural day-1-opening-rhythm beat", () => {
    const cards = getNarrativeEventCards(stateForDay(1));
    const ids = cards.map((event) => event.id);

    expect(ids).not.toContain("day-1-opening-rhythm");
  });

  it("gates Closing-kicker events to day_end phase only", () => {
    const openCards = getNarrativeEventCards(stateForDay(1));
    const closingCards = getNarrativeEventCards(stateForDay(1, { dayPhase: "day_end" }));

    expect(openCards.map((e) => e.id)).not.toContain("day-1-coffee-machine-flicker");
    expect(closingCards.map((e) => e.id)).toContain("day-1-coffee-machine-flicker");
  });

  it("never includes tone:'normal' events for any day", () => {
    for (const day of weekOneDays) {
      const cards = getNarrativeEventCards(stateForDay(day.day));
      expect(cards.every((event) => event.tone !== "normal")).toBe(true);
    }
  });

  it("uses the approved replacement event texts", () => {
    const byId = new Map(weekOneEvents.map((event) => [event.id, event.text]));

    expect(byId.get("day-2-herr-bohn-memory")).toBe(
      "Herr Bohn mentions that the corner used to be quieter. Before it remembered things."
    );
    expect(byId.get("day-6-kassandra-update")).toBe(
      "The register update is complete. KASSANDRA has filed an initial report. It was not asked to."
    );
    expect(byId.get("day-7-red-umbrella")).toBe(
      "A woman arrives with a red umbrella although it is not raining. She asks not to be recognized."
    );
  });
});

describe("resource HUD labels", () => {
  it("exposes cleanliness and stress as text labels without raw numbers", () => {
    const labels = getManagementHudLabels(createInitialGameState());

    expect(labels.cleanliness).not.toMatch(/\d/);
    expect(labels.stress).not.toMatch(/\d/);
  });
});

describe("day-7 letter", () => {
  it("returns the letter body without the debug weirdness line once revealed", () => {
    const revealed = stateForDay(7, {
      dayPhase: "day_end",
      demoComplete: true,
      weirdnessVisible: true,
      daySevenLetterOpened: true
    });
    const letter = getVisibleDaySevenLetter(revealed);

    expect(letter).toContain("Office for Extraordinary Operational Relevance");
    expect(letter).not.toContain("Visible weirdness");
    expect(letter).not.toContain("apocalypse operations remain locked");
  });

  it("stays hidden before the day-7 hook fires", () => {
    expect(getVisibleDaySevenLetter(stateForDay(7))).toBeNull();
  });
});
