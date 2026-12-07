# Management core candidate

Status: implementation candidate under the user's 2026-12-07 instruction to
redesign and implement the management core autonomously. These are explicit
working design choices, not a claim of user play acceptance. This extends the
old PROMPT-6B implementation boundary within the newly commissioned scope.

## One loop

Plan stock and wages → assign staff → choose care or cash and reserve
shift time → start the operation once → watch work and outcomes in the café →
intervene at shortages/story moments → use the shift result to fund tomorrow.
Days 1–2 remain the existing hands-on introduction; staff starts on Day 3. From Day 3 Paula can also execute a plan alone; hiring provides its own productive capacity, rather than merely unlocking an automatic button.

- Care serves the guest's current known/wanted recipe. Before a recovering guest,
  it clears that guest's actual table or tidies the room when this can enable the
  existing second heart. This work costs the existing cleaning action; there is
  no invented strategy reward. Insufficient time pauses for a management choice.
- Cash picks the in-stock unlocked recipe with the greatest expected sale minus
  ingredient replacement cost. This is contribution before wages/overhead,
  not net profit. Guest preference, reputation, streak and waste rules still apply.
- Reserve 0–2 remaining actions for the player's own work. The counter cannot
  consume this reserve. A genuinely free helper order may still proceed.
- Each visible step uses existing accounting. There is no additional stock,
  money, workforce or real-time deadline. One service start persists across guest
  changes; no repeated two-order start. Manual serving pauses the operation.
- New story beats, shortages, exhausted unreserved time and missing equipment
  pause the operation. Player pause is free. Background tabs and reloads pause;
  there is no offline production or catch-up. Closing never runs automatically.
- The next job shows its recipe/work, resource use and expected contribution or
  recovery. Cash, served guests and recovered hearts remain the actual outcomes.

## Invariants

Approved diorama, sprites and seat anchors remain unchanged. Preserve all seven
days, legacy saves, machine upgrade, independent double-espresso quota, helper
current main fees and event/letter gates. No native build, release or art approval implied.

## Verification scope

Compare care and cash on the same limited-stock dirty-room scenario. Confirm a
single start spans several guests, care spends time to gain an actual heart,
cash produces a different economic/guest outcome, reserves are respected,
bonus accounting survives story pauses, background/reload never produce sales,
and the player can still reach closing. Test the final candidate only within
the existing bounded local allowance; human acceptance remains open.

## Economic candidate, not an accepted price table

At the original 51b7a21 baseline, the old 4–7-sale economy could not repay a 14-Asche service wage: at reputation
25 the best recipe contributed about 1.2 Asche after ingredients. An extra order
was not a credible staffing benefit. This candidate doubles the six actual menu
prices. All previews and manual/automatic sales use the same product definitions.
During integration, main advanced to a02cdfa with approved #242 wages and shop
prices: Jana's trial remains 2, regular work is now 7 (Nino 10, Nele 9). Those
new main values, Research/training and rush rewards are preserved. The combined
prices allow the first cups upgrade after the tested three-guest opening; its
actual cost is still debited, rather than preserving the older affordability
expectation by changing a price silently.

Service/counter/barista work now has a finite extra-order pool, approximately one
staff order per ordinary shift action. The existing extra order is included,
not added twice. The routine alternates regular and staff orders; manual service
and double espresso retain their existing accounting. Paid extra capacity requires
stock and real waiting guests. Full stock can repay the wage; scarce stock cannot.
The real roster remains finite: first three familiar guests, the established
strange arrival(s), then remaining normal guests. No repeating Grau/Meda sales.

Jana on cleaning clears the actual next dirty place autonomously, at most once
per served customer plus the initial place. Her actual existing cleanliness gain
is used; low room cleanliness still needs paid upkeep. This routine does not
turn arbitrary manual cleaning into unlimited free work.

The automated economic comparison includes wages, overhead and replacement cost
of consumed stock. It checks both full utilization and an understocked café.
There is no invented subsidy, reward multiplier for choosing a priority, or
claim that every staffing choice is always profitable.

## Integration with Research and rushes

Routine table cleanup uses the same cleanliness and recovery logic, but does not
award manual Research. Training remains a reason to intervene personally. Trained
Jana's gain is used by the care planner; Nino's opening action contributes equally
to staff capacity whether the plan is chosen before or after opening. Existing
rush tips, complaints, saved progress and training purchases remain intact.
