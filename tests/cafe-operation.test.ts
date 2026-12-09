import { weekOneDays } from "../src/game/data/days";
import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../src/game/engine/gameState";
import { createInitialDayManagement } from "../src/game/engine/management";
import { getNextGuestPreview } from "../src/game/engine/selectors";
import { getOperationPlan, getOperationStep } from "../src/game/engine/operation";
import { gameReducer } from "../src/game/engine/reducer";
import { loadGameState, readGameSave, saveGameState, SAVE_KEY } from "../src/game/engine/save";
import type { GameState } from "../src/game/types/game";

function open(day: 3 | 5 = 5): GameState {
  const base = createInitialGameState();
  const selected = gameReducer({ ...base, day, dayPhase: "day_start",
    dayManagement: createInitialDayManagement(base.resources.reputation, day),
    unlocks: { ...base.unlocks, staff: true } }, { type: "select_helper", helperId: "jana", taskId: "service" });
  return gameReducer(selected, { type: "open_day" });
}
const plan = (s: GameState, priority: "care" | "cash", reserve = 0) => gameReducer(s, { type: "set_operation_plan", priority, reserve });
const start = (s: GameState) => gameReducer(s, { type: "start_operation" });
const tick = (s: GameState) => gameReducer(s, { type: "operation_tick", day: s.day, generation: getOperationPlan(s).generation });
function memoryStorage() {
  const data = new Map<string,string>();
  return { getItem: (key:string) => data.get(key) ?? null, setItem: (key:string,v:string) => {data.set(key,v);}, removeItem: (key:string) => {data.delete(key);} };
}
function atLukas() {
  const fitted = gameReducer(open(), { type: "install_second_brew_group" });
  const state = gameReducer(fitted, { type: "serve_double_espresso" });
  return { ...state, resources: { ...state.resources, cleanliness: 38 },
    dayManagement: { ...state.dayManagement, dirtyTableIds: ["left" as const] } };
}

describe("café operation planning", () => {
  it("makes care spend real time for a second heart while cash chooses a different, higher-contribution recipe", () => {
    const initial = atLukas();
    const care = start(plan(initial, "care"));
    const cash = start(plan(initial, "cash"));
    expect(getOperationStep(care).kind).toBe("clean");
    const cashStep = getOperationStep(cash);
    expect(cashStep.kind).toBe("serve");
    const prepared = tick(care);
    expect(prepared.dayManagement.customersServed).toBe(initial.dayManagement.customersServed);
    expect(prepared.resources.cleanliness).toBe(50);
    const cared = tick(prepared);
    const sold = tick(cash);
    expect((cared.dayManagement.heartsRestored ?? 0) - (initial.dayManagement.heartsRestored ?? 0)).toBe(2);
    expect((sold.dayManagement.heartsRestored ?? 0) - (initial.dayManagement.heartsRestored ?? 0)).toBe(1);
    expect(cared.dayManagement.actionPointsSpent - initial.dayManagement.actionPointsSpent).toBe(2);
    expect(sold.dayManagement.actionPointsSpent - initial.dayManagement.actionPointsSpent).toBe(1);
    expect(sold.guestMemory["laptop-lukas"]?.lastServedProductId).not.toBe(cared.guestMemory["laptop-lukas"]?.lastServedProductId);
    expect(sold.resources.money).toBeGreaterThan(cared.resources.money);
  });
  it("runs beyond two orders on one start and preserves reserved time", () => {
    const initial = atLukas();
    let state = start(plan({ ...initial, pendingEvents: [...weekOneDays[4].eventIds] }, "cash", 1));
    for (let i=0; i<10 && getOperationPlan(state).running; i++) state=tick(state);
    expect(getOperationPlan(state).served).toBeGreaterThan(2);
    expect(state.dayManagement.actionPointsRemaining).toBeGreaterThanOrEqual(1);
    expect(getOperationPlan(state).pauseReason).toMatch(/Reserved time|waiting guests have been served/);
    expect(state.dayManagement.dayFiveHelperImpact?.extraOrders).toBe(Math.floor(getOperationPlan(state).served / 2));
  });
  it("does not consume the player's last reserved action", () => {
    const initial=atLukas();
    const state=start(plan({...initial,dayManagement:{...initial.dayManagement,actionPointsRemaining:1}},"cash",1));
    expect(getOperationPlan(state).running).toBe(false);
    expect(getOperationPlan(state).pauseReason).toContain("Reserved time");
    expect(state.dayManagement.customersServed).toBe(initial.dayManagement.customersServed);
  });
  it("pauses at a new story beat without consuming the earned bonus, then uses it on resume", () => {
    const first = tick(start(plan(open(3), "cash")));
    expect(getOperationPlan(first).running).toBe(false);
    expect(getOperationPlan(first).bonusDue).toBe(true);
    const next = tick(start(first));
    expect(next.dayManagement.actionPointsSpent).toBe(first.dayManagement.actionPointsSpent);
    expect(next.dayManagement.helperExtraOrdersRemaining).toBe(0);
    expect(next.dayManagement.dayThreeObservations?.janaServed).toBe(true);
  });
  it("does not clean when the waiting guest would leave or there is no time to serve afterwards", () => {
    const initial = atLukas();
    for (const dayManagement of [
      { ...initial.dayManagement, actionPointsRemaining: 1 },
      { ...initial.dayManagement, currentGuestPatience: 15 }
    ]) {
      const state = start(plan({ ...initial, dayManagement }, "care"));
      expect(getOperationPlan(state).running).toBe(false);
      expect(state.supplies).toEqual(initial.supplies);
      expect(state.resources.cleanliness).toBe(38);
    }
  });
  it("pauses before spending on missing ingredients and offers no hidden substitute", () => {
    const initial = { ...atLukas(), supplies: { coffee: 0, milk: 5, pastries: 2 } };
    const state = start(plan(initial, "care"));
    expect(getOperationPlan(state).running).toBe(false);
    expect(getOperationPlan(state).pauseReason).toContain("coffee");
    expect(state.dayManagement.actionPointsSpent).toBe(initial.dayManagement.actionPointsSpent);
    expect(getOperationStep(plan(initial,"cash")).kind).toBe("serve");
  });
  it("ignores stale/duplicate ticks and pauses before a manual intervention", () => {
    const running = start(plan(atLukas(), "cash"));
    const old = { type: "operation_tick", day: running.day, generation: getOperationPlan(running).generation } as const;
    const first = gameReducer(running,old);
    expect(gameReducer(first,old)).toEqual(first);
    const paused = gameReducer(running,{type:"clean_tables"});
    expect(getOperationPlan(paused).running).toBe(false);
    expect(gameReducer(paused,old)).toEqual(paused);
    expect(gameReducer(running,{...old,day:3})).toEqual(running);
  });
  it("keeps a free pending guest visible after the last paid action", () => {
    const base=atLukas();
    const state=tick(start(plan({ ...base, dayManagement:{...base.dayManagement,actionPointsRemaining:1}},"cash")));
    expect(state.dayManagement.actionPointsRemaining).toBe(0);
    expect(getOperationPlan(state).bonusDue).toBe(true);
    expect(getNextGuestPreview(state)).not.toBeNull();
    const next=tick(state);
    expect(next.dayManagement.customersServed).toBe(state.dayManagement.customersServed+1);
    expect(next.dayManagement.actionPointsRemaining).toBe(0);
  });
  it("checks the entire care path including Jana's smaller free-table gain", () => {
    const base=atLukas();
    const state={...base,resources:{...base.resources,cleanliness:45},
      helperAssignment:{...base.helperAssignment!,taskId:"cleaning" as const},
      dayManagement:{...base.dayManagement,actionPointsRemaining:1}};
    expect(getOperationStep(plan(state,"care")).kind).toBe("pause");
    const enough={...state,dayManagement:{...state.dayManagement,actionPointsRemaining:2}};
    const next=getOperationStep(plan(enough,"care"));
    expect(next).toMatchObject({kind:"clean",free:true});
  });
  it("does not invent walkouts before Day4", () => {
    const base=atLukas();
    const state={...base,day:3 as const,dayManagement:{...base.dayManagement,customersServed:2,currentGuestPatience:0}};
    expect(getOperationStep(plan(state,"care")).kind).toBe("clean");
  });
  it("never charges a phantom helper sale after the last real guest", () => {
    const base=open();
    const count=weekOneDays[4].guestIds.length;
    const before={...base,dayManagement:{...base.dayManagement,customersServed:count-1,servedGuestIds:[]}};
    const after=gameReducer(before,{type:"serve_product",productId:"espresso"});
    expect(after.dayManagement.customersServed).toBe(count);
    expect(after.supplies.coffee).toBe(before.supplies.coffee-1);
    expect(after.dayManagement.helperExtraOrdersRemaining).toBe(before.dayManagement.helperExtraOrdersRemaining);
    expect(gameReducer(after,{type:"serve_product",productId:"espresso"}).resources).toEqual(after.resources);
  });
  it("lets cleaning staff own repeated real table work without free room-tidying", () => {
    const base=atLukas();
    const before={...base,helperAssignment:{...base.helperAssignment!,taskId:"cleaning" as const},
      dayManagement:{...base.dayManagement,helperAutonomousActions:1}};
    const running=start(plan(before,"cash"));
    expect(getOperationStep(running)).toMatchObject({kind:"clean",free:true});
    const cleaned=tick(running);
    expect(cleaned.dayManagement.actionPointsRemaining).toBe(before.dayManagement.actionPointsRemaining);
    expect(cleaned.dayManagement.helperAutonomousActions).toBe(2);
    expect(cleaned.dayManagement.dirtyTableIds).not.toContain("left");
    expect(getOperationStep(cleaned).kind).toBe("serve");
  });
  it("keeps manual research distinct from routine cleanup", () => {
    const initial = atLukas();
    const automatic = tick(start(plan(initial, "care")));
    const manual = gameReducer(initial, { type: "clean_table", tableId: "left" });
    expect(automatic.resources.cleanliness).toBe(manual.resources.cleanliness);
    expect(automatic.research ?? 0).toBe(initial.research ?? 0);
    expect(manual.research).toBeGreaterThan(initial.research ?? 0);
  });
  it("counts trained barista capacity consistently when planning before or after opening", () => {
    const base = open();
    const morning = { ...base, dayPhase: "day_start" as const, helperAssignment: null,
      trainedStaff: ["nino" as const], dayManagement: createInitialDayManagement(base.resources.reputation, 5) };
    const selected = gameReducer(morning, { type: "select_helper", helperId: "nino", taskId: "barista" });
    const early = gameReducer(plan(selected, "care"), { type: "open_day" });
    const late = plan(gameReducer(selected, { type: "open_day" }), "care");
    expect(getOperationPlan(early).staffOrdersRemaining).toBe(early.dayManagement.actionPointsRemaining);
    expect(getOperationPlan(early).staffOrdersRemaining).toBe(getOperationPlan(late).staffOrdersRemaining);
  });
  it("loads legacy saves and pauses a saved operation without losing its plan or bonus", () => {
    const storage=memoryStorage();
    saveGameState(open(),storage);
    expect(getOperationPlan(loadGameState(storage)).running).toBe(false);
    const running=start(plan(atLukas(),"cash",2));
    saveGameState(running,storage);
    const loaded=loadGameState(storage);
    expect(getOperationPlan(loaded)).toMatchObject({running:false,priority:"cash",reserve:2});
    expect(loaded.supplies).toEqual(running.supplies);
    expect(loaded.dayManagement.customersServed).toBe(running.dayManagement.customersServed);
    const corrupt={...running,dayManagement:{...running.dayManagement,operation:{...getOperationPlan(running),reserve:-1}}};
    storage.setItem(SAVE_KEY,JSON.stringify(corrupt));
    expect(readGameSave(storage).status).toBe("load-failed");
  });
});

describe("staffing economics on real recipes", () => {
  function shift(hired: boolean, stocked: boolean) {
    const base=createInitialGameState();
    const morning={...base,day:5 as const,dayPhase:"day_start" as const,
      dayManagement:createInitialDayManagement(base.resources.reputation,5),
      supplies: stocked ? {coffee:20,milk:20,pastries:12} : {coffee:1,milk:0,pastries:1},
      unlocks:{...base.unlocks,staff:true}};
    const selected=hired?gameReducer(morning,{type:"select_helper",helperId:"jana",taskId:"service"}):morning;
    let state=start(plan(gameReducer(selected,{type:"open_day"}),"cash",0));
    for(let n=0;n<40;n++){
      if(getOperationPlan(state).running) state=tick(state);
      else if(getOperationPlan(state).pauseReason.startsWith("A story")) state=start(state);
      else break;
    }
    const end=gameReducer(state,{type:"complete_day"});
    const used=end.dayManagement.suppliesUsed;
    const net=end.resources.money-base.resources.money-used.coffee*.8-used.milk*.4-used.pastries*1.2;
    return {state,end,net};
  }
  it("makes paid service staff earn their wage when fully supplied but lose money when underused",()=>{
    const solo=shift(false,true),staff=shift(true,true);
    expect(staff.state.helperAssignment?.dailyCost).toBe(7);
    expect(staff.state.dayManagement.customersServed).toBeGreaterThan(solo.state.dayManagement.customersServed);
    expect(staff.net).toBeGreaterThan(solo.net);
    const shortSolo=shift(false,false),shortStaff=shift(true,false);
    expect(shortStaff.net).toBeLessThan(shortSolo.net);
    expect(shortStaff.state.supplies.coffee).toBe(0);
    expect(staff.end.dayPhase).toBe("day_end");
  });
});
