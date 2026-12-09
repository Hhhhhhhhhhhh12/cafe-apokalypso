import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { advanceSpriteTravel, cafeSpriteId, getCafeSpriteProfile, type CafeSpriteId, type SpriteTravel } from "../src/ui/cafe/cafeSpriteProfiles";
import { StaffPortrait } from "../src/ui/cafe/CafeShiftHelper";
import { createInitialGameState } from "../src/game/engine/gameState";
import { CafePlaceholder } from "../src/ui/cafe/CafePlaceholder";

const initial: SpriteTravel = { distance: 0, view: "front", facing: 1, movedAt: -Infinity };
describe("sprite movement follows existing floor travel", () => {
  it("advances by distance rather than time or frame rate", () => {
    const a = advanceSpriteTravel(initial, 12, 16, 200, 30);
    const b = advanceSpriteTravel(initial, 12, 16, 200, 300);
    expect(a.distance).toBeCloseTo(25.6);
    expect(a.distance).toBe(b.distance);
  });
  it("preserves stride length when the café is scaled", () => {
    expect(advanceSpriteTravel(initial, 20, 10, 200, 100).distance)
      .toBeCloseTo(advanceSpriteTravel(initial, 10, 5, 100, 100).distance);
  });
  it("faces back-left on a return trip without reversing the gait", () => {
    const next = advanceSpriteTravel(initial, -8, -4, 180, 300);
    expect(next).toMatchObject({ view: "back", facing: -1, movedAt: 300 });
    expect(next.distance).toBeGreaterThan(0);
  });
  it("keeps the standing foot phase and direction when motion stops", () => {
    const walking = advanceSpriteTravel(initial, 8, 4, 180, 100);
    expect(advanceSpriteTravel(walking, 0, 0, 180, 150)).toBe(walking);
    expect(advanceSpriteTravel(walking, .01, -.01, 180, 150)).toBe(walking);
  });
  it("does not turn a route remount or layout jump into a long step", () => {
    expect(advanceSpriteTravel(initial, 1000, 1000, 180, 100)).toBe(initial);
    expect(advanceSpriteTravel(initial, 1, 1, 0, 100)).toBe(initial);
  });
});
describe("approved sprite and role boundaries", () => {
  const ids: CafeSpriteId[] = ["jana", "nino", "nele", "nele-gast", "fatou", "cem", "mira", "christa", "lukas", "bohn", "grau", "meda", "roter-regenschirm"];
  it.each(ids)("has complete directional sources for %s", id => {
    const p = getCafeSpriteProfile(id);
    for (const source of [p.front, p.back, p.walkFront, p.walkBack]) expect(source).toBeTruthy();
    expect(p.frames).toBe(24);
    expect(p.stride).toBeGreaterThan(0);
  });
  it("retains Kemal's accepted six-frame source", () => {
    const p = getCafeSpriteProfile("kemal");
    expect(p.frames).toBe(6);
    expect(p.walkFront).toContain("kemal-walk-v01-approved-style");
  });
  it("keeps owner Paula out of the commuter animation mapping", () => {
    expect(cafeSpriteId("paula")).toBeUndefined();
    const markup = renderToStaticMarkup(<CafePlaceholder gameState={createInitialGameState()} />);
    expect(markup).toContain("placeholder-staff-paula-apron");
    expect(markup).not.toContain('data-cafe-motion="paula"');
  });
  it("animates only Bohn's oldest appearance in the live queue", () => {
    const state = createInitialGameState();
    state.day = 2;
    state.dayManagement.customersServed = 5;
    const oldest = renderToStaticMarkup(<CafePlaceholder gameState={state} />);
    expect(oldest).toContain('data-cafe-motion="bohn"');
    const storage = { getItem: () => "0", setItem() {}, removeItem() {} };
    const younger = renderToStaticMarkup(<CafePlaceholder gameState={state} bohnStorage={storage} />);
    expect(younger).toContain("bohn-grey-temples-standing");
    expect(younger).not.toContain('data-cafe-motion="bohn"');
  });
  it("uses one identity in both Nele roles, with separate workwear", () => {
    expect(getCafeSpriteProfile("nele").front).not.toBe(getCafeSpriteProfile("nele-gast").front);
    const floor = renderToStaticMarkup(<StaffPortrait helperId="nele" alt="Nele" animated />);
    const picker = renderToStaticMarkup(<StaffPortrait helperId="nele" alt="Nele" />);
    expect(floor).toContain('data-cafe-motion="nele"');
    expect(picker).not.toContain('data-cafe-motion=');
  });
});
