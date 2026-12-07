import { getRestockPreview, getTomorrowHelperBudget } from "../../game/engine/selectors";
import { formatAsche } from "../../game/engine/currency";
import type { GameState } from "../../game/types/game";

export function HelperBudgetHint({ gameState }: { gameState: GameState }) {
  const preview = getRestockPreview(gameState);
  const budget = preview.canAfford ? getTomorrowHelperBudget(gameState, preview.balanceAfter) : null;
  if (!budget) return null;
  return <p className="action-hint" aria-label="Tomorrow’s helper budget">
    Tomorrow: {budget.name} · {formatAsche(budget.fee)}.
    {" "}{budget.balanceAfterHiring < 0
      ? `${formatAsche(-budget.balanceAfterHiring)} short after restocking.`
      : budget.balanceAfterHiring === 0
        ? "Restocking and hiring would empty the till."
        : `${formatAsche(budget.balanceAfterHiring)} left after restocking and hiring.`}
  </p>;
}
