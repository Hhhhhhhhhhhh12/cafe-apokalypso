import {
  canCompleteCurrentDay,
  getDayCoachHint,
  getDecorUpgradeOptions,
  getEquipmentShopOptions,
  getMissingRequiredActions,
  getVisibleStaffOptions,
  hasActionCapacity,
  type DayCoachTarget
} from "../../game/engine/selectors";
import { weekOneEvents } from "../../game/data/events";
import type { EventDefinition } from "../../game/types/content";
import { getHelperTaskHint, getHelperTaskLabel } from "../../game/engine/management";
import type { ProductId, StaffOptionId, UpgradeId } from "../../game/types/content";
import type {
  DecorSlotId,
  EquipmentSlotId,
  GameState,
  HelperTaskId,
  IngredientKey
} from "../../game/types/game";
import { weekOneUpgrades } from "../../game/data/upgrades";
import { GuestOrderControls } from "../interactions/GuestOrderControls";
import { SupplyPurchaseControls } from "../interactions/SupplyPurchaseControls";

interface ActionPanelProps {
  gameState: GameState;
  statusMessage: string;
  onServeProduct: (productId: ProductId) => void;
  onTakeOrder: () => void;
  onPrepareDrink: () => void;
  onCheckSupplies: () => void;
  onCleanTables: () => void;
  onAdjustOffer: () => void;
  onRunAdvertising: () => void;
  onRunSocialAd: () => void;
  onConsultKassandra: () => void;
  onSelectHelper: (helperId: StaffOptionId, taskId: HelperTaskId) => void;
  onOpenDay: () => void;
  onCompleteDay: () => void;
  onSetSupplyPurchase: (ingredient: IngredientKey, quantity: number) => void;
  onConfirmSupplyPurchase: () => void;
  onUpgradeDecor: (slot: DecorSlotId) => void;
  onBuyEquipment: (slot: EquipmentSlotId) => void;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
  onFinishSetup: () => void;
  onResetGame: () => void;
}

function resolveFloorLogEvents(gameState: GameState): EventDefinition[] {
  const pending = gameState.pendingEvents;
  if (!pending || pending.length === 0) return [];
  return weekOneEvents.filter(
    (event) => event.id !== "day-1-first-cup" && pending.includes(event.id)
  ) as EventDefinition[];
}

function FloorLog({ events }: { events: EventDefinition[] }) {
  if (events.length === 0) return null;
  return (
    <div className="floor-log" aria-label="Floor log">
      {events.map((event) => (
        <div
          key={event.id}
          className={`floor-log-card${event.tone === "anomaly" ? " floor-log-card--anomaly" : ""}`}
        >
          {event.kicker ? (
            <span className="floor-log-card__kicker">{event.kicker}</span>
          ) : null}
          <span className="floor-log-card__text">{event.text}</span>
          {event.flavorLines && event.flavorLines.length > 0 ? (
            <span className="floor-log-card__flavor">{event.flavorLines[0]}</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

const helperTasks: Record<StaffOptionId, HelperTaskId[]> = {
  jana: ["cleaning", "service"],
  nino: ["barista", "counter"],
  nele: ["marketing", "counter"]
};

export function ActionPanel({
  gameState,
  statusMessage,
  onServeProduct,
  onTakeOrder,
  onPrepareDrink,
  onCheckSupplies,
  onCleanTables,
  onAdjustOffer,
  onRunAdvertising,
  onRunSocialAd,
  onConsultKassandra,
  onSelectHelper,
  onOpenDay,
  onCompleteDay,
  onSetSupplyPurchase,
  onConfirmSupplyPurchase,
  onUpgradeDecor,
  onBuyEquipment,
  onBuyUpgrade,
  onFinishSetup,
  onResetGame
}: ActionPanelProps) {
  const canCloseDay = canCompleteCurrentDay(gameState);
  const missingActions = getMissingRequiredActions(gameState);

  return (
    <section className="panel action-panel" aria-labelledby="actions-title">
      <div className="panel-heading">
        <p className="eyebrow">Shift</p>
        <h2 id="actions-title">Actions</h2>
      </div>

      {gameState.dayPhase === "setup" ? (
        <SetupPanel
          gameState={gameState}
          onBuyEquipment={onBuyEquipment}
          onFinishSetup={onFinishSetup}
        />
      ) : null}

      {gameState.dayPhase === "day_start" ? (
        <HelperStartPanel
          gameState={gameState}
          onSelectHelper={onSelectHelper}
          onOpenDay={onOpenDay}
        />
      ) : null}

      {gameState.dayPhase === "open" ? (
        <OpenDayControls
          gameState={gameState}
          onServeProduct={onServeProduct}
          onTakeOrder={onTakeOrder}
          onPrepareDrink={onPrepareDrink}
          onCheckSupplies={onCheckSupplies}
          onCleanTables={onCleanTables}
          onAdjustOffer={onAdjustOffer}
          onRunAdvertising={onRunAdvertising}
          onRunSocialAd={onRunSocialAd}
          onConsultKassandra={onConsultKassandra}
          onCompleteDay={onCompleteDay}
          canCloseDay={canCloseDay}
        />
      ) : null}

      {gameState.dayPhase === "day_end" ? (
        <RestockPanel
          gameState={gameState}
          onSetSupplyPurchase={onSetSupplyPurchase}
          onConfirmSupplyPurchase={onConfirmSupplyPurchase}
          onUpgradeDecor={onUpgradeDecor}
          onBuyEquipment={onBuyEquipment}
          onBuyUpgrade={onBuyUpgrade}
        />
      ) : null}

      {(gameState.dayPhase === "open" || gameState.dayPhase === "day_end") ? (
        <FloorLog events={resolveFloorLogEvents(gameState)} />
      ) : null}

      <button
        type="button"
        className="secondary-button"
        onClick={() => {
          if (window.confirm("Start over from Day 1? This week's progress won't be saved.")) {
            onResetGame();
          }
        }}
      >
        Reset / New Game
      </button>

      <p id="close-day-requirements" className="action-hint">
        {gameState.demoComplete
          ? "Demo complete. Reset to replay the seven-day loop."
          : gameState.dayPhase === "day_start" || gameState.dayPhase === "setup"
            ? null
            : !canCloseDay
              ? `Before closing: ${formatMissingActions(missingActions)}.`
              : gameState.dayManagement.customersServed === 0
                ? "No customers served today — closing will cost reputation."
                : !gameState.completedActions.includes("clean_tables") &&
                  !(gameState.helperAssignment?.helperId === "jana" &&
                    gameState.helperAssignment.taskId === "cleaning")
                  ? "Tables not cleaned — closing now will cost cleanliness and reputation."
                  : "Core café tasks complete. The day can be closed."}
      </p>

      {/* Persistent live region: the <p> stays mounted so screen readers
          announce every status change (serve lines, KASSANDRA, supply warnings).
          The inner span remounts via key to replay the slide-in animation for
          sighted users without disturbing the live region. See GitHub #70. */}
      <p className="status-message" role="status" aria-live="polite" aria-atomic="true">
        <span key={statusMessage} className="status-message__text">
          {statusMessage}
        </span>
      </p>
    </section>
  );
}

function OpenDayControls({
  gameState,
  onServeProduct,
  onTakeOrder,
  onPrepareDrink,
  onCheckSupplies,
  onCleanTables,
  onAdjustOffer,
  onRunAdvertising,
  onRunSocialAd,
  onConsultKassandra,
  onCompleteDay,
  canCloseDay
}: {
  gameState: GameState;
  onServeProduct: (productId: ProductId) => void;
  onTakeOrder: () => void;
  onPrepareDrink: () => void;
  onCheckSupplies: () => void;
  onCleanTables: () => void;
  onAdjustOffer: () => void;
  onRunAdvertising: () => void;
  onRunSocialAd: () => void;
  onConsultKassandra: () => void;
  onCompleteDay: () => void;
  canCloseDay: boolean;
}) {
  const canAct = hasActionCapacity(gameState);
  const advertisingCanUseBonus = gameState.dayManagement.extraAdvertisingActions > 0;
  const canUseAdvertisingAction = canAct || advertisingCanUseBonus;
  const actionLockReason = canAct
    ? undefined
    : "No actions left today.";
  const coach = getDayCoachHint(gameState);
  const coachClass = (target: DayCoachTarget, base?: string) =>
    coach?.target === target
      ? [base, "cafe-coach-pulse"].filter(Boolean).join(" ")
      : base;

  return (
    <>
      <GuestOrderControls
        gameState={gameState}
        onServeProduct={onServeProduct}
      />

      <div className="action-budget" aria-label="Daily action capacity">
        <span>Actions left</span>
        <strong>
          {gameState.dayManagement.actionPointsRemaining} /{" "}
          {gameState.dayManagement.actionPointsRemaining +
            gameState.dayManagement.actionPointsSpent}
        </strong>
        <small>
          Each action uses one daily slot.
        </small>
      </div>

      {gameState.dayManagement.serveStreak >= 2 ? (
        <div
          className={`flow-meter${gameState.dayManagement.serveStreak >= 5 ? " flow-meter--hot" : ""}`}
          aria-label={`Flow streak: ${gameState.dayManagement.serveStreak} matched orders in a row`}
        >
          <span className="flow-meter__icon" aria-hidden="true">≈</span>
          <span className="flow-meter__label">Flow</span>
          <span className="flow-meter__count">×{gameState.dayManagement.serveStreak}</span>
        </div>
      ) : null}

      {gameState.helperAssignment ? (
        <div className="helper-slot" aria-label="Current helper assignment">
          {gameState.helperAssignment.flavorLine}
        </div>
      ) : null}

      {coach ? (
        // Coaching hint, not a beat — kept visible but out of the live region so
        // it doesn't compete with the status line for announcements. See #70.
        <p key={coach.text} className="cafe-coach">
          <span className="cafe-coach__icon" aria-hidden="true">☞</span>
          {coach.text}
        </p>
      ) : null}

      <div className="button-row">
        <button
          type="button"
          className={coachClass("serve")}
          onClick={onTakeOrder}
          disabled={!canAct}
          title={actionLockReason}
        >
          Take next order
        </button>
        <button
          type="button"
          onClick={onPrepareDrink}
          disabled={!canAct}
          title={actionLockReason}
        >
          Brew for next guest
        </button>
        <button
          type="button"
          className={coachClass("clean")}
          onClick={onCleanTables}
          disabled={!canAct}
          title={actionLockReason}
        >
          Clean tables
        </button>
        <button type="button" onClick={onCheckSupplies} disabled={!canAct} title={actionLockReason}>
          Check supplies
        </button>
        {gameState.unlocks.pricing ? (
          <button
            type="button"
            className={coachClass("offer", "secondary-button")}
            onClick={onAdjustOffer}
            disabled={!canAct || gameState.dayManagement.offerReviewed}
            title={
              gameState.dayManagement.offerReviewed
                ? "The offer board has already been reviewed today."
                : actionLockReason
            }
          >
            Review offer board
          </button>
        ) : null}
        {gameState.unlocks.advertising ? (
          <button
            type="button"
            className="secondary-button"
            onClick={onRunAdvertising}
            disabled={!canUseAdvertisingAction || gameState.dayManagement.advertisingRun}
            title={
              gameState.dayManagement.advertisingRun
                ? "A flyer has already gone out today."
                : canUseAdvertisingAction
                  ? "€2 · +1 reputation"
                  : actionLockReason
            }
          >
            Run flyer (€2)
          </button>
        ) : null}
        {gameState.unlocks.advertising && gameState.day >= 5 ? (
          <button
            type="button"
            className="secondary-button"
            onClick={onRunSocialAd}
            disabled={!canAct || gameState.dayManagement.socialAdRun}
            title={
              gameState.dayManagement.socialAdRun
                ? "A social post has already gone out today."
                : canAct
                  ? "€5 · +3 reputation"
                  : actionLockReason
            }
          >
            Social post (€5)
          </button>
        ) : null}
        {gameState.unlocks.kassandra ? (
          <button
            type="button"
            className="secondary-button"
            onClick={onConsultKassandra}
            disabled={!canAct || gameState.dayManagement.kassandraConsulted}
            title={
              gameState.dayManagement.kassandraConsulted
                ? "KASSANDRA has already been consulted today."
                : actionLockReason
            }
          >
            Consult KASSANDRA
          </button>
        ) : null}
        <button
          type="button"
          onClick={onCompleteDay}
          disabled={!canCloseDay}
          aria-describedby="close-day-requirements"
        >
          {gameState.day === 7 ? "Finish Day 7" : "Close day"}
        </button>
      </div>


      {!canAct ? (
        <p className="action-capacity-warn" role="status">
          No actions left for this shift.
        </p>
      ) : null}
    </>
  );
}

function EquipmentShop({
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
              {option.next.name} · €{option.next.cost}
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

function SetupPanel({
  gameState,
  onBuyEquipment,
  onFinishSetup
}: {
  gameState: GameState;
  onBuyEquipment: (slot: EquipmentSlotId) => void;
  onFinishSetup: () => void;
}) {
  const hasMachine = gameState.equipment.machine >= 1;
  const hasGrinder = gameState.equipment.grinder >= 1;
  const hasSeating = gameState.equipment.seating >= 1;

  return (
    <div className="setup-panel" aria-label="Set up the café before opening">
      <p className="setup-panel__intro">
        We cannot make sense of the old machine, grinder or clock, so they have
        been set aside. KASSANDRA stays. Buy a coffee machine and a grinder
        separately before opening. Seating and a replacement clock are optional;
        without seating, guests order at the counter and stand.
      </p>

      <EquipmentShop
        gameState={gameState}
        onBuyEquipment={onBuyEquipment}
        heading="Equipment"
      />

      <p className="action-hint">Till: €{gameState.resources.money}</p>

      <button type="button" onClick={onFinishSetup} disabled={!hasMachine || !hasGrinder}>
        {hasMachine && hasGrinder
          ? hasSeating
            ? "Open the café"
            : "Open with standing room only"
          : !hasMachine ? "Buy a coffee machine to open" : "Buy a coffee grinder to open"}
      </button>
    </div>
  );
}

function HelperStartPanel({
  gameState,
  onSelectHelper,
  onOpenDay
}: {
  gameState: GameState;
  onSelectHelper: (helperId: StaffOptionId, taskId: HelperTaskId) => void;
  onOpenDay: () => void;
}) {
  const staffOptions = getVisibleStaffOptions(gameState);
  const soloPenaltyActive = gameState.day >= 4;
  const hasHelper = Boolean(gameState.helperAssignment);

  return (
    <div className="helper-picker" aria-label="Day-start helper assignment">
      <p className="helper-picker__intro">
        From Day 3 you can hire one helper for the day, or open alone. Pick a single
        task below — the choice locks when the day opens.
      </p>
      {soloPenaltyActive ? (
        <p className="helper-picker__warn">
          The dilemma: a helper costs money up front, but opening alone from Day 4 wears
          on you — expect about <strong>+10 stress</strong> by closing.
        </p>
      ) : null}
      {staffOptions.map((staffOption) => (
        <fieldset key={staffOption.id}>
          <legend>
            Hire {staffOption.name} · €{staffOption.dailyCost}
            {gameState.resources.money < staffOption.dailyCost ? " · Can't afford" : ""}
          </legend>
          <div className="radio-row">
            {helperTasks[staffOption.id].map((taskId) => (
              <label key={taskId} title={getHelperTaskHint(taskId)}>
                <input
                  type="radio"
                  name="helper-assignment"
                  disabled={gameState.resources.money < staffOption.dailyCost}
                  checked={
                    gameState.helperAssignment?.helperId === staffOption.id &&
                    gameState.helperAssignment.taskId === taskId
                  }
                  onChange={() => onSelectHelper(staffOption.id, taskId)}
                />
                <span className="helper-task">
                  <span className="helper-task__label">{getHelperTaskLabel(taskId)}</span>
                  <small className="helper-task__hint">{getHelperTaskHint(taskId)}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <button type="button" onClick={onOpenDay}>
        {hasHelper
          ? "Open with selected help"
          : soloPenaltyActive
            ? "Open without help (a harder solo day)"
            : "Open without help"}
      </button>
    </div>
  );
}

function RestockPanel({
  gameState,
  onSetSupplyPurchase,
  onConfirmSupplyPurchase,
  onUpgradeDecor,
  onBuyEquipment,
  onBuyUpgrade
}: {
  gameState: GameState;
  onSetSupplyPurchase: (ingredient: IngredientKey, quantity: number) => void;
  onConfirmSupplyPurchase: () => void;
  onUpgradeDecor: (slot: DecorSlotId) => void;
  onBuyEquipment: (slot: EquipmentSlotId) => void;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
}) {
  const decorOptions = getDecorUpgradeOptions(gameState);

  return (
    <SupplyPurchaseControls
      gameState={gameState}
      onSetSupplyPurchase={onSetSupplyPurchase}
      onConfirmSupplyPurchase={onConfirmSupplyPurchase}
    >
      <div className="decor-shop" aria-label="Upgrade café décor">
        <h3>Décor</h3>
        {decorOptions.map((option) => (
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
                onClick={() => onUpgradeDecor(option.id)}
                title={option.next.reputationBonus > 0 ? `Rep +${option.next.reputationBonus}` : undefined}
              >
                {option.next.name} · €{option.next.cost}
                {option.next.reputationBonus > 0 ? ` · ★${option.next.reputationBonus}` : ""}
              </button>
            ) : (
              <span className="decor-row__maxed">Best available</span>
            )}
          </div>
        ))}
      </div>

      <EquipmentShop
        gameState={gameState}
        onBuyEquipment={onBuyEquipment}
        heading="Equipment upgrades"
      />

      <UpgradeShop gameState={gameState} onBuyUpgrade={onBuyUpgrade} />
    </SupplyPurchaseControls>
  );
}

function UpgradeShop({
  gameState,
  onBuyUpgrade
}: {
  gameState: GameState;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
}) {
  const available = weekOneUpgrades.filter(
    (upgrade) =>
      upgrade.cost > 0 &&
      upgrade.unlockDay <= gameState.day + 1 &&
      !gameState.purchasedUpgrades.includes(upgrade.id)
  );

  if (available.length === 0) {
    return null;
  }

  return (
    <div className="decor-shop upgrade-shop" aria-label="Buy café upgrades">
      <h3>Upgrades</h3>
      <p className="action-hint">Invest before tomorrow's opening.</p>
      {available.map((upgrade) => {
        const affordable = upgrade.cost <= gameState.resources.money;
        return (
          <div className="decor-row" key={upgrade.id}>
            <span className="decor-row__label">
              <strong>{upgrade.name}</strong>
              <em>{upgrade.summary}</em>
            </span>
            <button
              type="button"
              className="secondary-button"
              disabled={!affordable}
              onClick={() => onBuyUpgrade(upgrade.id)}
              title={!affordable ? `€${upgrade.cost} needed` : upgrade.summary}
            >
              Buy: {upgrade.name} · €{upgrade.cost}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function formatMissingActions(actions: readonly string[]): string {
  const labels: Record<string, string> = {
    take_order: "serve an order",
    prepare_drink: "prepare a drink",
    clean_tables: "clean tables"
  };

  return actions.map((action) => labels[action] ?? action).join(", ");
}
