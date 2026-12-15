import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../src/game/engine/gameState";
import { getProductById } from "../src/game/engine/management";
import { ShiftDashboard } from "../src/ui/cafe/ShiftDashboard";
import { CafePlaceholder } from "../src/ui/cafe/CafePlaceholder";

const noop = () => {};
function renderBoard(state = createInitialGameState(), ready = true) {
  return renderToStaticMarkup(<ShiftDashboard state={state} ready={ready}
    product={getProductById("cappuccino")} onServe={noop} onStock={noop} />);
}

describe("Shift dashboard", () => {
  it("previews the last milk without consuming it", () => {
    const state = createInitialGameState();
    state.supplies.milk = 1;
    const board = renderBoard(state);
    expect(board).toContain('data-low="true">1 → 0');
    expect(board).not.toContain('class="shift-serve" disabled');
    expect(state.supplies.milk).toBe(1);
  });

  it("does not quick-serve while short, waiting, or out of actions", () => {
    const state = createInitialGameState();
    expect(renderBoard(state, false)).toContain('class="shift-serve" disabled');
    state.supplies.milk = 0;
    expect(renderBoard(state)).toContain("Unavailable");
    expect(renderBoard(state)).toContain('class="shift-serve" disabled');
    state.supplies.milk = 1;
    state.dayManagement.actionPointsRemaining = 0;
    expect(renderBoard(state)).toContain('class="shift-serve" disabled');
  });

  it("tracks the guest count separately from required cleaning", () => {
    const state = createInitialGameState();
    state.day = 7;
    state.dayManagement.customersServed = 4;
    expect(renderBoard(state)).toContain("4/4");
    expect(renderBoard(state)).not.toContain("✓");
    state.dayManagement.cleaningActions = 1;
    expect(renderBoard(state)).toContain("✓");
  });

  it("switches from stock inspection to restocking at close", () => {
    const state = createInitialGameState();
    const view = () => renderToStaticMarkup(<CafePlaceholder gameState={state} onAction={noop} />);
    expect(view()).toContain("Check stock");
    state.dayPhase = "day_end";
    expect(view()).toContain('class="shift-restock"');
    expect(view()).not.toContain("Check stock");
  });
});
