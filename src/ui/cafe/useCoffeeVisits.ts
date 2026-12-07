import { useEffect, useRef, useState } from "react";
import { getServiceTableId } from "../../game/engine/management";
import { getGuestForCustomer } from "../../game/engine/selectors";
import type { GuestId } from "../../game/types/content";
import type { GameState, TableId } from "../../game/types/game";

type Visit = {
  id: number;
  guest: GuestId;
  table?: TableId;
  phase: "waiting" | "carrying" | "seated" | "leaving";
  delay: number;
};

// Tables are already booked by the successful serve. Keep their cups out of
// the cleaning UI until the drinker gets up. No replay on load or extra turn.
export function useCoffeeVisits(state: GameState, brewing: boolean, reduced: boolean) {
  const { day, dayPhase, dayManagement: shift } = state;
  const [previous, setPrevious] = useState(shift);
  const [visits, setVisits] = useState<Visit[]>([]);
  if (previous !== shift) setPrevious(shift);
  if (dayPhase !== "open" || shift.customersServed < previous.customersServed) {
    if (visits.length) setVisits([]);
  } else if (day <= 3 && shift.customersServed > previous.customersServed &&
    shift.suppliesUsed.coffee > previous.suppliesUsed.coffee) {
    const tables = shift.dirtyTableIds.filter(id => !previous.dirtyTableIds.includes(id));
    const orders: Visit[] = [];
    for (let i = previous.customersServed; i < shift.customersServed; i++) {
      const guest = shift.servedGuestIds?.[i] ?? getGuestForCustomer(state, i + previous.guestsLost)?.id;
      const assigned = getServiceTableId(state, i, guest);
      const table = tables.find(id => id === assigned && !orders.some(order => order.table === id));
      if (!guest || (reduced && !table)) continue;
      orders.push({ id: i, guest, table, phase: reduced ? "seated" : "waiting",
        delay: reduced ? 0 : (i - previous.customersServed) * 420 });
    }
    setVisits([...visits, ...orders]);
  }

  // Start the walk on the actual handoff, including the animation fallback.
  if (!brewing && visits.some(v => v.phase === "waiting")) {
    setVisits(visits.map(v => v.phase === "waiting" ? { ...v, phase: "carrying" } : v));
  }

  // Each visit has an independent clock. New guests and rerenders must not
  // restart a drink or delay a table becoming available for Jana.
  const clocks = useRef(new Map<number, { phase: Visit["phase"]; until: number }>());
  useEffect(() => {
    const deadlines = clocks.current;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (const id of deadlines.keys()) {
      if (!visits.some(v => v.id === id)) deadlines.delete(id);
    }
    for (const visit of visits) {
      const { phase, id, table, delay } = visit;
      if (phase === "waiting") continue;
      const duration = phase === "carrying" ? 1250 + delay : phase === "seated" ? 3200 : 1100;
      if (deadlines.get(id)?.phase !== phase) {
        deadlines.set(id, { phase, until: performance.now() + duration });
      }
      const next = phase === "carrying" && table ? "seated" :
        phase === "seated" && !reduced ? "leaving" : null;
      timers.push(setTimeout(() => {
        setVisits(current => next
          ? current.map(v => v === visit ? { ...v, phase: next } : v)
          : current.filter(v => v !== visit));
      }, Math.max(0, deadlines.get(id)!.until - performance.now())));
    }
    return () => timers.forEach(clearTimeout);
  }, [visits, reduced]);
  return visits;
}
