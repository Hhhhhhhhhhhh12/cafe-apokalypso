// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { useCafeOperation, OPERATION_STEP_MS } from "../src/app/useCafeOperation";
import { createInitialGameState } from "../src/game/engine/gameState";
import { getOperationPlan } from "../src/game/engine/operation";
import type { GameState } from "../src/game/types/game";
let root:Root;
const dispatch=vi.fn();
let hidden=false;
const base=createInitialGameState();
const running={...base,day:3 as const,dayPhase:"open" as const,dayManagement:{...base.dayManagement,
  operation:{...getOperationPlan(base),running:true,generation:1}}};
function Probe({state,enabled=true}:{state:GameState;enabled?:boolean}){useCafeOperation(state,dispatch,enabled);return null;}
beforeEach(()=>{
  vi.useFakeTimers();vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);dispatch.mockClear();hidden=false;
  Object.defineProperty(document,"hidden",{configurable:true,get:()=>hidden});
  root=createRoot(document.createElement("div"));
});
afterEach(()=>{act(()=>root.unmount());vi.useRealTimers();vi.unstubAllGlobals();Reflect.deleteProperty(document,"hidden");});
it("schedules one visible job and cancels an outstanding job on pause",()=>{
  act(()=>root.render(<Probe state={running}/>));
  act(()=>vi.advanceTimersByTime(OPERATION_STEP_MS));
  expect(dispatch).toHaveBeenCalledExactlyOnceWith({type:"operation_tick",day:3,generation:1});
  act(()=>root.render(<Probe state={{...running,dayManagement:{...running.dayManagement,operation:{...running.dayManagement.operation,generation:2}}}}/>));
  act(()=>root.render(<Probe state={base}/>));
  act(()=>vi.advanceTimersByTime(OPERATION_STEP_MS*5));
  expect(dispatch).toHaveBeenCalledTimes(1);
});
it("pauses on hiding and never catches up missed orders",()=>{
  act(()=>root.render(<Probe state={running}/>));
  act(()=>{hidden=true;document.dispatchEvent(new Event("visibilitychange"));});
  expect(dispatch).toHaveBeenCalledWith({type:"pause_operation",reason:"Paused while you were away."});
  act(()=>{hidden=false;document.dispatchEvent(new Event("visibilitychange"));vi.advanceTimersByTime(OPERATION_STEP_MS*10);});
  expect(dispatch.mock.calls.some(([action])=>action.type==="operation_tick")).toBe(false);
});
it("does not run while saving needs attention",()=>{
  act(()=>root.render(<Probe state={running} enabled={false}/>));
  act(()=>vi.advanceTimersByTime(OPERATION_STEP_MS*5));
  expect(dispatch).toHaveBeenCalledExactlyOnceWith({type:"pause_operation",reason:"Saving needs attention. Operation paused."});
});
