import { getHouseOffers, getOperationPlan, getOperationStep } from "../../game/engine/operation";
import { getIngredientRequirement } from "../../game/engine/management";
import { formatAsche } from "../../game/engine/currency";
import type { GameAction, GameState } from "../../game/types/game";

export function OperationControls({ gameState, onAction }: { gameState: GameState; onAction: (action: GameAction) => void }) {
  if (gameState.day < 3 || !["day_start", "open"].includes(gameState.dayPhase) || gameState.demoComplete || gameState.cafeClosed) return null;
  const plan = getOperationPlan(gameState);
  const step = getOperationStep(gameState);
  const offers = getHouseOffers(gameState);
  const selectedOffer = offers.find(offer => offer.product.id === plan.cashProductId);
  const setPriority = (priority: typeof plan.priority) => onAction({ type: "set_operation_plan", priority, reserve: plan.reserve });
  const actor = gameState.helperAssignment?.locked && ["service", "counter", "barista"].includes(gameState.helperAssignment.taskId)
    ? { jana: "Jana", nino: "Nino", nele: "Nele" }[gameState.helperAssignment.helperId] : "Paula";
  return <section className={`cafe-operation${plan.running ? " cafe-operation--running" : ""}`} aria-label="Café operation">
    <div className="cafe-operation__controls">
      <div className="cafe-operation__priorities" role="group" aria-label="Operating priority">
        <button type="button" aria-pressed={plan.priority === "care"} onClick={() => setPriority("care")}
          title="Guest wishes and clean recovery places. Uses time for care.">♥ Care</button>
        <button type="button" aria-pressed={plan.priority === "cash"} onClick={() => setPriority("cash")}
          title="Sell the house offer, or let staff choose the highest contribution. Guests may prefer something else.">◈ Cash</button>
      </div>
      <label className="cafe-operation__reserve">Keep for me
        <select aria-label="Actions reserved for my interventions" value={plan.reserve}
          onChange={event => onAction({ type: "set_operation_plan", priority: plan.priority, reserve: Number(event.target.value) })}>
          {[0, 1, 2].map(n => <option key={n} value={n}>{n} {n === 1 ? "action" : "actions"}</option>)}
        </select>
      </label>
      <button type="button" className="cafe-operation__toggle"
        disabled={!plan.running && (gameState.dayPhase !== "open" || step.kind === "pause")}
        onClick={() => onAction({ type: plan.running ? "pause_operation" : "start_operation" })}>
        {plan.running ? "Ⅱ Pause café" : "▶ Run café"}
      </button>
    </div>
    {plan.priority === "cash" && <details className="cafe-operation__offers">
      <summary>House offer <strong>{selectedOffer?.product.name ?? "Auto"}</strong>
        {selectedOffer && <span className="cafe-operation__stock" data-empty={selectedOffer.portions === 0}>
          {selectedOffer.portions} portions in stock
        </span>}
      </summary>
      <small>Contribution before wages and overhead</small>
      <div className="cafe-operation__offer-grid" role="group" aria-label="House recipe">
        <button type="button" aria-pressed={!plan.cashProductId}
          onClick={() => onAction({ type: "set_operation_plan", priority: "cash", reserve: plan.reserve, cashProductId: null })}
          title="Choose the highest contribution from recipes in stock. May change between guests.">
          <span aria-hidden="true">↻</span><strong>Auto</strong><small>Best contribution</small>
        </button>
        {offers.map(({ product, portions, contribution, requirements, reputation }) => <button key={product.id} type="button"
          aria-pressed={plan.cashProductId === product.id}
          aria-label={`${product.name}: ${portions} portions in stock, ${formatAsche(contribution)} after ingredients, before wages and overhead${reputation ? `, Nino adds ${reputation} reputation` : ""}`}
          title={`${requirements.map(item => `${item.amount} ${item.ingredient}`).join(" · ")}. Contribution before wages and overhead. Pauses when sold out.`}
          onClick={() => onAction({ type: "set_operation_plan", priority: "cash", reserve: plan.reserve, cashProductId: product.id })}>
          <span className="serve-menu__icon" data-product={product.id} aria-hidden="true" />
          <strong>{product.name}</strong>
          <small data-empty={portions === 0}>{portions} portions · {formatAsche(contribution)}{reputation > 0 && ` · ★ +${reputation}`}</small>
        </button>)}
      </div>
    </details>}
    <div className="cafe-operation__next" aria-live="polite" aria-atomic="true">
      <strong>{plan.running ? `${actor} is working` : "Next"}</strong>
      {step.kind === "serve" ? <span>{step.guest} · {step.product.name}
        {" · "}{step.free ? "staff order · no action" : "1 action"}
        {" · "}<span title="Contribution after ingredients, before wages and overhead">◈ {formatAsche(step.contribution)}</span>
        {step.hearts > 0 && ` · ♥ +${step.hearts}`}
        <small>{["coffee", "milk", "pastries"].map(ingredient => {
          const amount = getIngredientRequirement(step.product, ingredient as "coffee" | "milk" | "pastries", gameState.helperAssignment);
          return amount ? `${amount} ${ingredient}` : null;
        }).filter(Boolean).join(" · ")}</small>
      </span> : step.kind === "clean" ? <span>Prepare {step.guest}’s place · {step.free ? "Jana, no action" : "1 action"}</span>
        : <span>{gameState.dayPhase === "day_start" ? "Choose your plan, then open the café." : step.reason}</span>}
    </div>
    {!plan.running && plan.pauseReason && !plan.pauseReason.startsWith("Plan updated") && step.kind !== "pause" && <p className="cafe-operation__pause">{plan.pauseReason}</p>}
    {(plan.served > 0 || plan.cleanups > 0) && <small className="cafe-operation__result">Operation: {plan.served} served · {plan.cleanups} places prepared · {plan.staffOrdersRemaining + gameState.dayManagement.helperExtraOrdersRemaining} staff orders left</small>}
  </section>;
}
