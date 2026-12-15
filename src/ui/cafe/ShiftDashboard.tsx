import { formatAsche } from "../../game/engine/currency";
import { getIngredientRequirement, getMissingIngredients, PATIENCE_TICK } from "../../game/engine/management";
import { getObjectiveStatus, guestGoals } from "../../game/engine/objectives";
import { getExpectedProductIncome, getGuestPatienceState, getIngredientLabel, hasActionCapacity } from "../../game/engine/selectors";
import type { ProductDefinition } from "../../game/types/content";
import type { GameState } from "../../game/types/game";
import { ShiftIcon } from "./ShiftIcon";

interface DashboardProps {
  state: GameState;
  product?: ProductDefinition;
  ready: boolean;
  onServe: (product: ProductDefinition) => void;
  onStock: (button: HTMLButtonElement) => void;
}

const ingredients = ["coffee", "milk", "pastries"] as const;

export function ShiftDashboard({ state, product, ready, onServe, onStock }: DashboardProps) {
  const { supplies, dayManagement, helperAssignment } = state;
  const target = guestGoals[state.day];
  const goal = getObjectiveStatus(state);
  const patience = getGuestPatienceState(state);
  const available = product && !getMissingIngredients(product, supplies, helperAssignment).length;
  const canServe = ready && hasActionCapacity(state) && !dayManagement.operation?.running;

  return <aside className="shift-board" aria-label="Shift overview">
    <section>
      <h3>Daily goal {goal.completed && <span>✓</span>}</h3>
      <div className="shift-row">Guests <strong>{dayManagement.customersServed}/{target}</strong></div>
      <div className="shift-progress" aria-hidden="true">
        {Array.from({ length: target }, (_, i) => <span key={i} data-full={i < dayManagement.customersServed} />)}
      </div>
      <small>{goal.objective.completionHint}</small>
    </section>
    <section>
      <h3>Supplies</h3>
      {ingredients.map(key => <div key={key} className="shift-row">
        <ShiftIcon name={key} />{getIngredientLabel(key)}
        <strong data-low={supplies[key] <= 3}>{supplies[key]}</strong>
      </div>)}
    </section>
    <section>
      <h3>Order {patience && state.day >= 4 &&
        <span className="shift-time" role="img" aria-label={`Guest patience: ${patience.label}`}>
          {Array.from({ length: patience.max / PATIENCE_TICK }, (_, i) =>
            <span key={i} data-full={i * PATIENCE_TICK < patience.patience}><ShiftIcon name="timer" /></span>)}
        </span>}</h3>
      {product ? <>
        <div className="shift-ticket">
          <ShiftIcon name={product.id === "croissant" ? "pastries" : "cup"} />
          <strong>{product.name}</strong>
          {ingredients.map(key => {
            const amount = getIngredientRequirement(product, key, helperAssignment);
            if (!amount) return null;
            const after = supplies[key] - amount;
            return <div key={key} className="shift-row">
              <ShiftIcon name={key} />{getIngredientLabel(key)}
              <strong data-low={after <= 0}>{supplies[key]} → {after < 0 ? "Short" : after}</strong>
            </div>;
          })}
          <div className="shift-row shift-total">Est. sale
            <strong>{available ? "+" + formatAsche(getExpectedProductIncome(state, product)) : "Unavailable"}</strong>
          </div>
        </div>
        <button type="button" className="shift-serve" disabled={!canServe || !available}
          onClick={() => onServe(product)}>Serve · −1 action</button>
      </> : <small>{hasActionCapacity(state) ? "Choose a product from the menu." : "No actions left."}</small>}
    </section>
    <button type="button" onClick={event => onStock(event.currentTarget)}><ShiftIcon name="stock" />Check stock</button>
  </aside>;
}
