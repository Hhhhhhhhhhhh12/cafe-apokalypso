import kemalStanding from "../../../assets/sprites/guests/placeholder-guest-kemal-v02-approved-style.png";
import kemalWalk from "../../../assets/sprites/guests/placeholder-guest-kemal-walk-v01-approved-style.png";
import profiles from "../../../asset-inbox/reviews/2026-12-09-sprites/animationsprofile.json";
import review from "../../../asset-inbox/reviews/2026-12-09-sprites/daten.json";

const urls = import.meta.glob<string>(
  "../../../asset-inbox/reviews/2026-12-09-sprites/*/{vorne,hinten,gehen-vorne,gehen-hinten,ruhig-vorne,ruhig-hinten}.png",
  { eager: true, query: "?url", import: "default" },
);
export type CafeSpriteId = keyof typeof profiles | "jana" | "kemal";
export type SpriteView = "front" | "back";
export interface CafeSpriteProfile {
  front: string; back: string; walkFront: string; walkBack: string;
  idleFront?: string; idleBack?: string; stride: number; frames: number;
  anchors: { front: number; back: number };
}
function url(id: string, file: string) {
  return urls[`../../../asset-inbox/reviews/2026-12-09-sprites/${id}/${file}.png`];
}
export function cafeSpriteId(id: string): CafeSpriteId | undefined {
  return id === "jana" || id === "kemal" || Object.prototype.hasOwnProperty.call(profiles, id) ? id as CafeSpriteId : undefined;
}
export function getCafeSpriteProfile(id: CafeSpriteId): CafeSpriteProfile {
  if (id === "kemal") return {
    front: kemalStanding, back: kemalStanding, walkFront: kemalWalk, walkBack: kemalWalk,
    stride: 48, frames: 6, anchors: { front: 130, back: 130 },
  };
  const entry = review.cast.find(c => c.id === id)!;
  return {
    front: url(id, "vorne"), back: url(id, "hinten"),
    walkFront: url(id, "gehen-vorne"), walkBack: url(id, "gehen-hinten"),
    idleFront: url(id, "ruhig-vorne"), idleBack: url(id, "ruhig-hinten"),
    stride: id === "jana" ? 24 / .43 : profiles[id].stride, frames: 24,
    anchors: { front: entry.anchors.vorne[0], back: entry.anchors.hinten[0] },
  };
}

export interface SpriteTravel { distance: number; view: SpriteView; facing: 1 | -1; movedAt: number }
export function advanceSpriteTravel(previous: SpriteTravel, dx: number, dy: number, size: number, now: number): SpriteTravel {
  const distance = Math.hypot(dx, dy);
  // Layout changes and a newly mounted route are not steps across the floor.
  if (size <= 0 || distance > size * 2 || distance < .05) return previous;
  return {
    distance: previous.distance + distance / size * 256,
    view: Math.abs(dy) > .05 ? dy > 0 ? "front" : "back" : previous.view,
    facing: Math.abs(dx) > .05 ? dx > 0 ? 1 : -1 : previous.facing,
    movedAt: now,
  };
}
