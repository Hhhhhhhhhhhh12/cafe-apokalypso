import { useEffect, useRef } from "react";
import { advanceSpriteTravel, getCafeSpriteProfile, type CafeSpriteId, type SpriteTravel } from "./cafeSpriteProfiles";

/** A visual layer only: the existing actor still owns its route, timers and controls. */
export function CafeMotionSprite({ id }: { id: CafeSpriteId }) {
  const frameRef = useRef<HTMLSpanElement>(null);
  const profile = getCafeSpriteProfile(id);
  useEffect(() => {
    const frame = frameRef.current;
    const host = frame?.parentElement?.parentElement;
    const world = host?.closest<HTMLElement>(".cafe-world, .cafe-diorama");
    if (!frame || !host || !world) return;
    const actor = host.closest<HTMLElement>(".cafe-jana, .cafe-visit, .placeholder-guest-normal-01");
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let point: { x: number; y: number; width: number } | undefined;
    let travel: SpriteTravel = { distance: 0, view: "front", facing: 1, movedAt: -Infinity };
    let lastPaint = "";
    function paint(source: string, index: number, facing: number, anchor: number, state: string) {
      const key = `${source}:${index}:${facing}:${anchor}:${state}:${travel.view}`;
      if (key === lastPaint) return;
      lastPaint = key;
      frame!.style.backgroundImage = `url("${source}")`;
      frame!.style.backgroundSize = index < 0 ? "100% 100%" : `${profile.frames * 100}% 100%`;
      frame!.style.backgroundPosition = `${index < 0 ? 0 : index * 100 / (profile.frames - 1)}% 0`;
      frame!.style.transform = `scaleX(${facing}) translateX(${(128 - anchor) / 256 * 100}%)`;
      frame!.dataset.motionState = state;
      frame!.dataset.motionView = travel.view;
      frame!.dataset.motionFrame = String(Math.max(0, index));
    }
    function tick(now: number) {
      raf = 0;
      if (motion?.matches || document.hidden) return;
      const worldBox = world!.getBoundingClientRect();
      const hostBox = host!.getBoundingClientRect();
      if (!worldBox.width || !hostBox.height) return;
      if (actor) {
        const box = actor.getBoundingClientRect();
        const next = { x: (box.left + box.width / 2 - worldBox.left) / worldBox.width,
          y: (box.bottom - worldBox.top) / worldBox.width, width: worldBox.width };
        if (point && Math.abs(next.width - point.width) < .5) {
          travel = advanceSpriteTravel(travel, (next.x - point.x) * worldBox.width,
            (next.y - point.y) * worldBox.width, hostBox.height, now);
        }
        point = next;
      }
      const back = travel.view === "back";
      const walking = now - travel.movedAt < 100;
      const idle = back ? profile.idleBack : profile.idleFront;
      paint(walking ? back ? profile.walkBack : profile.walkFront : idle ?? (back ? profile.back : profile.front),
        walking ? Math.floor(travel.distance / profile.stride * profile.frames) % profile.frames : idle ? Math.floor(now / 160) % 24 : -1,
        travel.facing, back ? profile.anchors.back : profile.anchors.front, walking ? "walking" : "idle");
      raf = requestAnimationFrame(tick);
    }
    function resume() {
      cancelAnimationFrame(raf);
      raf = 0;
      point = undefined;
      travel = { ...travel, movedAt: -Infinity };
      if (motion?.matches || document.hidden) {
        travel = { ...travel, view: "front", facing: 1 };
        paint(profile.front, -1, 1, profile.anchors.front, "still");
      }
      else if (host!.getBoundingClientRect().height > 0) raf = requestAnimationFrame(tick);
    }
    resume();
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(resume);
    resize?.observe(world);
    document.addEventListener("visibilitychange", resume);
    motion?.addEventListener?.("change", resume);
    return () => {
      cancelAnimationFrame(raf);
      resize?.disconnect();
      document.removeEventListener("visibilitychange", resume);
      motion?.removeEventListener?.("change", resume);
    };
  }, [id, profile.front, profile.back, profile.walkFront, profile.walkBack, profile.idleFront,
    profile.idleBack, profile.stride, profile.frames, profile.anchors.front, profile.anchors.back]);
  return <span className="cafe-motion-layer" aria-hidden="true">
    <span ref={frameRef} className="cafe-motion-frame" data-motion-state="still"
      style={{ backgroundImage: `url("${profile.front}")`, transform: `translateX(${(128 - profile.anchors.front) / 256 * 100}%)` }} />
  </span>;
}
