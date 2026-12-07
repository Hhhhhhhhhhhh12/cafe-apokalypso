import type { CSSProperties } from "react";
import { approvedSeats, type SeatedGuestId } from "../../game/data/approvedSeats";
import type { GuestId } from "../../game/types/content";
import type { TableId } from "../../game/types/game";
import meda from "../../../assets/sprites/guests/placeholder-guest-meda-seated-v02-back-review.png";

export function CafeTableGuest({ guestId, table }: { guestId: GuestId; table?: TableId }) {
  const seat = approvedSeats[guestId as SeatedGuestId] ??
    { table, chair: "back", contact: [590, 830] };
  const sprite = guestId.split("-").slice(-1)[0];
  return <span className={`placeholder-guest placeholder-guest-seated cafe-seat-slot cafe-seat-slot--${seat.chair}`}
    data-seated-guest={guestId} data-guest={guestId.split("-").slice(-1)[0]} data-seat={`${seat.table}-${seat.chair}`} data-service-table={seat.table}
    aria-hidden="true" style={{
      "--seat-contact-x": `${seat.contact[0] / 1254 * 100}%`,
      "--seat-contact-y": `${seat.contact[1] / 1254 * 100}%`
    } as CSSProperties}>
    {guestId === "meda"
      ? <img className="cafe-pilot-asset cafe-pilot-asset--guest" src={meda} alt="" />
      : <span className="cafe-pilot-asset cafe-pilot-asset--guest" data-sprite={sprite} />}
  </span>;
}
