import { useState } from "react";
import { HelperBudgetHint } from "../interactions/HelperBudgetHint";
import { formatAsche } from "../../game/engine/currency";
import { staffTraining } from "../../game/data/staff";
import {
  getEquipmentShopOptions,
  getIngredientLabel,
  getRestockPreview,
  getRecipeRestockPlans,
  getVisibleStaffOptions
} from "../../game/engine/selectors";
import { getHelperDailyCost, getHelperTaskHint, getHelperTaskLabel, SUPPLY_UNIT_COSTS } from "../../game/engine/management";
import { getRushStart } from "../../game/engine/rush";
import type { ProductId, StaffOptionId } from "../../game/types/content";
import type { EquipmentSlotId, GameState, HelperTaskId, IngredientKey } from "../../game/types/game";
import { StaffPortrait } from "./CafeShiftHelper";

const helperTasks: Record<StaffOptionId, HelperTaskId[]> = {
  jana: ["cleaning", "service"],
  nino: ["barista", "counter"],
  nele: ["marketing", "counter"]
};

const restockIngredients: IngredientKey[] = ["coffee", "milk", "pastries"];

const compactTaskHints: Record<HelperTaskId, string> = {
  cleaning: "Clears places · no action",
  service: "Extra orders in operation",
  barista: "Single drinks · +1 reputation, up to 3",
  counter: "Less stress · extra orders",
  marketing: "1 flyer without an action · 1 extra order"
};

export function OpeningEquipment({
  gameState,
  onBuyEquipment,
  onGoToDoor
}: {
  gameState: GameState;
  onBuyEquipment: (slot: EquipmentSlotId) => void;
  onGoToDoor: () => void;
}) {
  const options = getEquipmentShopOptions(gameState);

  return (
    <>
      <p className="opening-till">In the till <strong>{formatAsche(gameState.resources.money)}</strong></p>
      <div className="opening-equipment">
        {options.map(({ id, label, currentTierName, unowned, next }) => (
          <div className="opening-equipment__item" key={id}>
            <div className="opening-equipment__label">
              <strong>{label}</strong>
              <small>{unowned ? (id === "machine" || id === "grinder") ? "Required to open" : "Optional" : currentTierName}</small>
            </div>
            {next && (unowned || next.affordable) ? (
              <button
                type="button"
                className="secondary-button"
                disabled={!next.affordable}
                onClick={() => onBuyEquipment(id)}
              >
                {next.name} · {formatAsche(next.cost)}
                {next.reputationBonus > 0 ? ` · +${next.reputationBonus} reputation` : null}
              </button>
            ) : null}
          </div>
        ))}
      </div>
      {gameState.equipment.machine >= 1 && gameState.equipment.grinder >= 1 ? (
        <button type="button" onClick={onGoToDoor}>Go to the door <span aria-hidden="true">→</span></button>
      ) : null}
    </>
  );
}

export function EquipmentShop({
  gameState,
  onBuyEquipment,
  heading
}: {
  gameState: GameState;
  onBuyEquipment: (slot: EquipmentSlotId) => void;
  heading: string;
}) {
  const options = getEquipmentShopOptions(gameState);

  return (
    <div className="decor-shop equipment-shop" aria-label="Buy café equipment">
      <h3>{heading}</h3>
      {options.map((option) => (
        <div className="decor-row" key={option.id}>
          <span className="decor-row__label">
            <strong>{option.label}</strong>
            <em>{option.currentTierName}</em>
          </span>
          {option.next ? (
            <button
              type="button"
              className="secondary-button"
              disabled={!option.next.affordable}
              onClick={() => onBuyEquipment(option.id)}
              title={option.next.reputationBonus > 0 ? `Rep +${option.next.reputationBonus}` : undefined}
            >
              {option.next.name} · {formatAsche(option.next.cost)}
              {option.next.reputationBonus > 0 ? ` · ★${option.next.reputationBonus}` : ""}
            </button>
          ) : (
            <span className="decor-row__maxed">Best available</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function HelperStartPanel({
  gameState,
  onSelectHelper,
  onClearHelper,
  onTrainHelper,
  onOpenDay
}: {
  gameState: GameState;
  onSelectHelper: (helperId: StaffOptionId, taskId: HelperTaskId) => void;
  onClearHelper: () => void;
  onTrainHelper?: (helperId: StaffOptionId) => void;
  onOpenDay: () => void;
}) {
  const staffOptions = getVisibleStaffOptions(gameState);
  const soloPenaltyActive = gameState.day >= 5;
  const isDayFive = gameState.day === 5;
  const hasHelper = Boolean(gameState.helperAssignment);
  const research = gameState.research ?? 0;
  const rushStart = getRushStart(gameState.day);
  const selectedFee = gameState.helperAssignment ? getHelperDailyCost(gameState.helperAssignment.helperId, gameState.day) : 0;
  const afterWages = gameState.resources.money - selectedFee;

  return (
    <div className="helper-picker" aria-label="Day-start helper assignment">
      <div className="helper-picker__budget" aria-live="polite">
        <span>Cash <strong>{formatAsche(gameState.resources.money)}</strong></span>
        <span>Wage <strong>−{formatAsche(selectedFee)}</strong></span>
        <span>Left <strong>{formatAsche(afterWages)}</strong></span>
      </div>
      {rushStart !== null && <p className="helper-picker__warn"
        title="Solo shifts have stronger reputation losses from rush complaints and add 10 stress at closing.">
        Rush after {rushStart} guests · solo +10 stress
      </p>}
      {onTrainHelper && <details className="helper-picker__research">
        <summary>{research} Research · training</summary>
        <small>Wipe dirty tables yourself to earn Research. A wipe enabling an extra recovery heart earns 2.</small>
      </details>}
      {staffOptions.map((staffOption) => {
        const cost = getHelperDailyCost(staffOption.id, gameState.day);
        const canAfford = gameState.resources.money >= cost;
        const trial = gameState.day === 3 && staffOption.id === "jana";
        const training = staffTraining[staffOption.id];
        const trained = gameState.trainedStaff?.includes(staffOption.id);
        return <fieldset key={staffOption.id} data-selected={gameState.helperAssignment?.helperId === staffOption.id}>
          <legend>
            <StaffPortrait className="helper-picker__portrait" helperId={staffOption.id} alt="" />
            Hire {staffOption.name} · {formatAsche(cost)}
            {trial ? " trial shift" : ""}
            {!canAfford ? " · Can't afford" : ""}
          </legend>
          <div className="radio-row">
            {helperTasks[staffOption.id].map((taskId) => (
              <label key={taskId} title={getHelperTaskHint(taskId)}>
                <input
                  type="radio"
                  name="helper-assignment"
                  aria-label={`${staffOption.name}: ${getHelperTaskLabel(taskId)}`}
                  aria-description={getHelperTaskHint(taskId)}
                  disabled={!canAfford}
                  checked={
                    gameState.helperAssignment?.helperId === staffOption.id &&
                    gameState.helperAssignment.taskId === taskId
                  }
                  onChange={() => onSelectHelper(staffOption.id, taskId)}
                />
                <span className="helper-task">
                  <span className="helper-task__label">{getHelperTaskLabel(taskId)}</span>
                  <small className="helper-task__hint">{compactTaskHints[taskId]}</small>
                </span>
              </label>
            ))}
          </div>
          {onTrainHelper && (
            <details className="helper-training">
              <summary>{trained ? "Trained" : `Train · ${training.cost} Research`}</summary>
              <small>{training.name} · {training.effect}</small>
              {!trained && (
                <button type="button" className="secondary-button"
                  disabled={research < training.cost} onClick={() => onTrainHelper(staffOption.id)}>
                  Train {staffOption.name} · {training.cost} Research
                </button>
              )}
            </details>
          )}
        </fieldset>;
      })}
      {hasHelper ? <button type="button" className="secondary-button" onClick={onClearHelper}>Work alone instead</button> : null}
      <button type="button" disabled={afterWages < 0} onClick={onOpenDay}>
        {isDayFive
          ? hasHelper ? "Open with help" : "Open alone · 1 fewer action · +10 stress at closing"
          : hasHelper
          ? "Open with selected help"
          : soloPenaltyActive
            ? "Open without help (a harder solo day)"
            : gameState.day === 3 ? "Open alone · 0 Asche" : "Open without help"}
      </button>
    </div>
  );
}

export function RestockControls({
  gameState,
  onSetSupplyPurchase,
  onConfirmSupplyPurchase,
  onSkipRestocking,
  onPlanRecipe
}: {
  gameState: GameState;
  onSetSupplyPurchase: (ingredient: IngredientKey, quantity: number) => void;
  onConfirmSupplyPurchase: () => void;
  onSkipRestocking: () => void;
  onPlanRecipe?: (productId: ProductId, portions: number) => void;
}) {
  const preview = getRestockPreview(gameState);
  const nothingToBuy = restockIngredients.every(
    (i) => gameState.pendingSupplyPurchase[i] === 0
  );

  return (
    <div className="restock-panel" aria-label="Buy supplies for tomorrow">
      {onPlanRecipe && <RecipeRestockPlanner gameState={gameState} onPlanRecipe={onPlanRecipe} />}
      {restockIngredients.map((ingredient) => {
        const qty = gameState.pendingSupplyPurchase[ingredient];
        const stock = gameState.supplies[ingredient];
        const cap = preview.maxPurchase[ingredient];
        return (
          <div className="restock-row" key={ingredient}>
            <span className="restock-row__label">
              {getIngredientLabel(ingredient)}
              <span className="restock-row__stock">{stock} in stock · {formatAsche(SUPPLY_UNIT_COSTS[ingredient])} each</span>
            </span>
            <div className="stepper">
              <button
                type="button"
                aria-label={`Buy one fewer ${getIngredientLabel(ingredient)}`}
                disabled={qty <= 0}
                onClick={() => onSetSupplyPurchase(ingredient, qty - 1)}
              >
                −
              </button>
              <output aria-label={`${getIngredientLabel(ingredient)} units to buy`}>
                {qty > 0 ? `+${qty}` : "—"}
              </output>
              <button
                type="button"
                aria-label={`Buy one more ${getIngredientLabel(ingredient)}`}
                disabled={qty >= cap}
                onClick={() => onSetSupplyPurchase(ingredient, qty + 1)}
              >
                +
              </button>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        className="restock-confirm"
        disabled={!nothingToBuy && !preview.canAfford}
        onClick={onConfirmSupplyPurchase}
      >
        {nothingToBuy
          ? "Open tomorrow without restocking"
          : `Restock · ${formatAsche(preview.totalCost)} → ${formatAsche(preview.balanceAfter)} left`}
      </button>
      <HelperBudgetHint gameState={gameState} />
      {!preview.canAfford ? (
        <p className="action-hint">Reduce the quantities to stay within {formatAsche(gameState.resources.money)}.</p>
      ) : null}
      {!nothingToBuy ? (
        <>
          <button type="button" className="secondary-button" onClick={onSkipRestocking}>
            Open tomorrow without restocking
          </button>
          {!preview.canServeWithoutRestock && (
            <p className="action-hint">Skipping leaves nothing to sell tomorrow.</p>
          )}
        </>
      ) : null}
    </div>
  );
}

function RecipeRestockPlanner({ gameState, onPlanRecipe }: {
  gameState: GameState;
  onPlanRecipe: (productId: ProductId, portions: number) => void;
}) {
  const [portions, setPortions] = useState(4);
  const plans = getRecipeRestockPlans(gameState, portions);
  if (!plans.length) return null;
  return <details className="recipe-restock-planner">
    <summary>Plan stock by recipe</summary>
    <label>Stock for <select aria-label="Target portions after restocking" value={portions}
      onChange={event => setPortions(Number(event.target.value))}>
      {[2, 4, 6, 8, 12].map(count => <option key={count} value={count}>{count} portions</option>)}
    </select></label>
    <div className="recipe-restock-planner__cards" role="group" aria-label="Replace basket with missing recipe ingredients">
      {plans.map(plan => <button key={plan.product.id} type="button" className="secondary-button"
        disabled={!plan.withinCapacity}
        aria-label={`Plan ${portions} ${plan.product.name}: replace basket, ${formatAsche(plan.totalCost)}`}
        title="Replaces the basket with missing ingredients. Does not buy yet or choose tomorrow's menu."
        onClick={() => onPlanRecipe(plan.product.id, portions)}>
        <span className="serve-menu__icon" data-product={plan.product.id} aria-hidden="true" />
        <strong>{plan.product.name}</strong>
        <small>{!plan.withinCapacity ? "Exceeds storage" : plan.totalCost === 0 ? "Already in stock" : formatAsche(plan.totalCost)}</small>
        {plan.withinCapacity && plan.totalCost > 0 && <small className={plan.balanceAfter < 0 ? "recipe-restock-planner__short" : ""}>
          {plan.balanceAfter < 0 ? `${formatAsche(-plan.balanceAfter)} short` : `${formatAsche(plan.balanceAfter)} left`}
        </small>}
      </button>)}
    </div>
    <small>Replaces basket · buy below · choose tomorrow’s menu separately</small>
  </details>;
}
