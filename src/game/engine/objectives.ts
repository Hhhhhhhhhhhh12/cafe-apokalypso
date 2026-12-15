import { weekOneDays } from "../data";
import type { DayObjectiveDefinition } from "../types/content";
import type { DayObjectiveStatus, GameState } from "../types/game";

export interface ObjectiveStatusView {
  objective: DayObjectiveDefinition;
  status: DayObjectiveStatus;
  completed: boolean;
}

export function getCurrentObjective(state: GameState): DayObjectiveDefinition {
  return weekOneDays[state.day - 1].objective;
}

export function getObjectiveStatus(state: GameState): ObjectiveStatusView {
  const objective = getCurrentObjective(state);
  const completed = isObjectiveCompleted(state);
  const status: DayObjectiveStatus = completed
    ? "completed"
    : state.dayPhase === "day_end"
      ? "missed"
      : "active";

  return {
    objective,
    status,
    completed
  };
}

export const DAY_SEVEN_SERVE_GOAL = 4;
export const guestGoals = { 1: 2, 2: 3, 3: 2, 4: 2, 5: 3, 6: 3, 7: DAY_SEVEN_SERVE_GOAL } as const;

export function isObjectiveCompleted(state: GameState): boolean {
  const management = state.dayManagement;
  const served = management.customersServed >= guestGoals[state.day];

  switch (state.day) {
    case 1:
      return served && hasShiftCleaning(state);
    case 2:
      return served && state.resources.stress <= 60;
    case 3:
      return served;
    case 4:
      return management.advertisingRun && served;
    case 5:
      return management.helperDecisionMade && served;
    case 6:
      return management.kassandraConsulted && served;
    case 7:
      return served && hasShiftCleaning(state);
    default:
      return false;
  }
}

export function hasShiftCleaning(state: GameState): boolean {
  return state.dayManagement.cleaningActions > 0 ||
    state.completedActions.includes("clean_tables") ||
    (state.helperAssignment?.helperId === "jana" && state.helperAssignment.taskId === "cleaning");
}
