import { useEffect, type Dispatch } from "react";
import type { GameAction, GameState } from "../game/types/game";

export const OPERATION_STEP_MS = 3600;

/** Presentation pacing only. Hidden/reloaded cafés never accrue work. */
export function useCafeOperation(state: GameState, dispatch: Dispatch<GameAction>, enabled: boolean) {
  useEffect(() => {
    const operation = state.dayManagement.operation;
    if (!operation?.running) return;
    if (!enabled || document.hidden) {
      dispatch({ type: "pause_operation", reason: !enabled ? "Saving needs attention. Operation paused." : "Paused while you were away." });
      return;
    }
    const timer = window.setTimeout(() => {
      if (!document.hidden) dispatch({ type: "operation_tick", day: state.day, generation: operation.generation });
    }, OPERATION_STEP_MS);
    const hide = () => {
      if (document.hidden) {
        window.clearTimeout(timer);
        dispatch({ type: "pause_operation", reason: "Paused while you were away." });
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => { window.clearTimeout(timer); document.removeEventListener("visibilitychange", hide); };
  }, [state, dispatch, enabled]);
}
