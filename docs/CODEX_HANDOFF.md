# Codex Handoff

## Autonomous core continuation — 2026-12-07

The integrated core is main `3b20a1f` / PR #245 (611 tests and both PR/main CI
passed). The user's next instruction commissions more meaningful management and
less text while preserving the approved diorama, characters and seats. Work is
on `codex/management-stock-policy`, based on that main. See the continuation
sections in [the core candidate](MANAGEMENT_CORE_CANDIDATE.md): house offers,
Nino's drink-quality fit, recipe-based purchasing and compact wage decisions.
Two focused read-only subagents assisted design and control review. No integration
or new native build is implied by the development checks. The user set a shared
weekly-usage stopping threshold of 40 percent remaining; check the account limit
between packages and do not spend a reset credit.


## Management core candidate — 2026-12-07

The user rejected the previous prototype as an adequate core and commissioned
an autonomous redesign with subagents. Candidate branch: `codex/management-core-loop`,
based on merged main `51b7a215d23cb145e1f0b06b1d97da7cbf9ebe9b` (PR #244).
See [design and economic assumptions](MANAGEMENT_CORE_CANDIDATE.md).

Implemented: persistent player-started operation from Day 3, care/cash priorities,
0–2 reserved actions, actual table cleanup, bounded productive staff capacity,
finite real guest demand, stock/story/manual/background/reload pauses. Prices are
an explicit economic candidate; wages and stock costs retain existing values.
The approved room, character artwork and seat anchors were not changed.

Two read-only subagents reviewed core decisions and implementation. Their findings
(phantom last-guest sales, invisible free-order guests, Day-3 patience exception)
were corrected and covered with targeted regressions. Local verification stayed
below the 15-minute package budget, each run below 5 minutes: 206 targeted tests
in the final engine/save/guest group, an earlier 46-case operation/clock/service
and recovery group (overlapping core cases), TypeScript and scoped ESLint passed.
The existing deterministic seven-day route through the letter also passed
(19.9 seconds including process startup). Isolated Chromium at 1024×768 passed
care/cash comparison, pause, reload without production, closing and overflow
checks in 24.6 seconds. Care gained two hearts for two actions; cash gained one
heart for one action with higher revenue from the identical starting state.

The user subsequently explicitly requested main integration. The integration
candidate reconciles current main `a02cdfa` (Research/training/rushes from #242 and
jsdom from #240) with this core. Current main wages/shop prices remain intact;
menu prices follow the core candidate. Routine cleanup earns no manual Research,
and trained helper effects feed the operation planner. Main integration proceeds
through a PR and regular CI. Human acceptance and finished economic balance are
not established by technical checks. No native build or publication is requested.

## Cloud-to-local reconciliation — 2026-12-07

This snapshot reconciles the readable cloud handovers with GitHub main
`51b7a215d23cb145e1f0b06b1d97da7cbf9ebe9b`, after
[PR #244](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/244).
The existing **CA - Orchestrator** owns integration and play-feedback coordination.
The historical entries below retain the checks and limits of their original runs.

| Work item | Reconciled outcome |
| --- | --- |
| Lockfile and tooling | [#241](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/241), [#239](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/239) and [#227](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/227) are merged. The old lockfile-repair handover is complete. Main uses typescript-eslint 8.73.0, Vitest 5.1.2 and Vite 8.4.1. |
| Screenshots | [#180](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/180) is merged. Its later report records regeneration of all four images and visual inspection of the full UI on October 17. The earlier failed Chromium download is historical. These images do not certify the current UI. |
| Nele and guest display | [#193](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/193) and [#194](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/194) are merged. Current Day 2 orders begin Kemal, Nele, Lukas. The old display handover left visual browser acceptance open; its technical results do not settle current human play acceptance. |
| Controls and coordination | The implementation discussed in [#190](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/190) was already present in `9c60669`; that redundant PR was closed without merging. [#192](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/192) and [#186](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/186) are merged. Codex is the primary workspace; the older mandatory tool-role split is historical. |
| Above-fold layout | [#223](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/223) was closed because main already contains the compact header, resources above the cafe and feedback in the scene. The old sticky-status proposal is historical design input. |
| Staff service and helper budget | [#244](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/244) is merged. Its main [CI run](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/actions/runs/47803960931) completed successfully. Human play feedback for Days 2–3 remains with the existing orchestrator. |

### Open packages at this snapshot

- [#242](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/242) remains a
  draft at `9515248c27ac6e16f1e7d6a5f62c3fd6e43ba8f0`. It adds persistent Research
  and staff training, rushes from Day 5, recovery tips and revised prices/wages.
  Its reported 578 tests and browser checks belong to that older branch. Its
  successful PR checks do not verify combination with #244.
- [#240](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/240) and
  [#243](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/243) remain open
  dependency updates for jsdom and cross-spawn.
- [#201](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/201) remains an
  open documentation proposal for the paused audio direction. Audio production
  and runtime integration remain outside that proposal.

### Preparing #242 against the integrated staff service

The draft branches from `dcc189f` before #244. A source-only three-way comparison
finds textual conflicts in `CafeManagement.tsx` and `day-five-floor.test.tsx`.
Other shared service files combine textually, which does not establish behavioral
compatibility.

The draft changes `getHelperDailyCost` to accept `(helperId, day)`. The newly
integrated `getTomorrowHelperBudget` still calls `(helperId, regularCost, day)`.
An integration must update this call together with the cost function and preserve
Jana's Day-3 trial fee. The unchanged call would fail TypeScript's argument-count
check and pass Jana's regular fee as the day at runtime. See the immutable
[budget caller](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/blob/51b7a215d23cb145e1f0b06b1d97da7cbf9ebe9b/src/game/engine/selectors.ts#L850)
and [draft fee function](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/blob/9515248c27ac6e16f1e7d6a5f62c3fd6e43ba8f0/src/game/engine/management.ts#L452).

Staff service already calls `applySuccessfulServe` once per order. The draft's
recovery tips and rush bookkeeping extend that same function. Preserve the
staff-service caller's own action/bonus accounting, preference selection and
story/shortage pauses when combining them. Manual helper double-service, staffed
service and double espresso have distinct ordering and timing behavior.

The draft intentionally accepts older open saves without Research, training or
rush fields. Such shifts remain rush-free; a new opening initializes the new
rules. Saved mid-rush progress must survive reload. Existing staff XP remains.

The revised regular wages (Jana/Nino/Nele from 14/22/20 to 7/10/9 Asche) and higher
shop prices belong to #242's product scope. Training spends Research, not hiring
money. The old 14-Asche wording below describes the #244 baseline. Approval of
#244's budget display does not establish approval of this separate balancing.

Focused cases for a later integration are recorded here as a plan.

- Day-2 restock predicts Jana's Day-3 fee of 2 Asche; subsequent forecasts equal
  the next opening's actual hiring charge under the selected wage rules.
- Staff service crosses into and completes a rush, with each guest's recovery,
  tips and ledger entry counted once; repeat after a mid-rush reload.
- Compare manual helper double-service, staffed service and double espresso at
  rush boundaries, including critical patience and different preferences.
- Shortage or story pauses after the first staffed order preserve that sale and
  leave the second order's action, bonus and reward available for later use.
- Trained Jana's cleaning, Nino's barista action and trained Nele's rush bonus
  retain their respective role conditions.
- An old open Day-5 save remains rush-free, a fresh shift initializes the rush,
  and existing staff XP and saved research/training remain intact.

### Evidence and remaining handover limits

This reconciliation used chat messages, Git history, source/diff comparison and
existing GitHub check results. No game tests, builds or browser runs were executed
for this documentation change. Association of #242 with a particular LinuxBook
chat remains unverified. Uncommitted files in cloud working directories could not
be inspected through the conversation records.

### Local combined candidate — 2026-12-07

After the source reconciliation, the user explicitly approved combining the full
#242 draft locally with the integrated staff service and running bounded checks.
That approval includes Research/training, rushes and the draft's revised prices
and wages. Main integration, human acceptance and publication remain separate.

The candidate combines main `51b7a21` with draft `9515248`. It preserves the shared
`HelperBudgetHint`, removes the draft's duplicate budget calculation, updates the
fee caller to the two-argument API, and reconciles the Day-5 budget expectations
with the 7-Asche regular wage. Existing per-guest staff accounting remains in use.

The six scoped modules passed all 154 cases (`research-and-rush`, `staff-service`,
`management-prototype-integration`, `day-five-floor`, `management-tradeoff`,
`balancing`). TypeScript 7.0.2 and ESLint on all changed TypeScript files passed.
Added regressions cover staffed-rush rewards and ledger totals, partial-rush save
and continued stock blockage, plus forecast/opening-fee equality for Days 2–6.
A read-only review of the combined service/budget/training paths found no further
blocking issue.

An isolated 1280x1400 Chromium case used the visible door, training, assignment,
staff service and restock controls. It verified Nele's Research debit, 9-Asche
hiring charge, once-only 6-Asche rush tip, training/rush persistence after reload,
and Jana's 2-Asche forecast with 1.2 Asche left after the selected purchase.
No page errors occurred. The successful run including its own server startup and
cleanup took 9.0 seconds. Two earlier harness attempts used the wrong URL prefix
and omitted opening the restock view; those failures remain in the measured
52.7-second total for all check processes, including the initial cache-write
startup failure. Browser contexts and owned servers were closed.

The first local checks reused existing packages without installing dependencies. Actual
versions were Vitest 5.1.0, Vite 8.3.6 and typescript-eslint 8.72.1, while the
merged manifest requests 5.1.2, 8.4.1 and 8.73.0 respectively. Package caches were
isolated in this candidate. This is a material verification limit for the local
result. The subsequent fresh-dependency verification below resolves this version
limit and records the complete suite and build.

### Fresh-dependency verification and main integration — 2026-12-07

The user explicitly authorized a fresh installation, tests and build, followed by
main integration after successful results. The code candidate is `b3c304a`.
`npm ci --no-audit --no-fund` installed 219 packages in the isolated worktree and
left both package files unchanged. Resolved versions are React/React DOM 19.3.1,
Vitest 5.1.2, Vite 8.4.1, typescript-eslint 8.73.0 and jsdom 30.1.3. The project
compiler remains TypeScript 7.0.2 with the existing TypeScript-6 lint alias.

Local verification on Node 24.16.0 / npm 11.18.0 passed all 592 tests in 39 files
(11.6 seconds), TypeScript (1.5 seconds), complete ESLint (15.4 seconds) and the
production build of all three entry points (1.9 seconds). jsdom printed notices
for its absent optional canvas backend; all assertions passed. The same isolated
training/counter/rush/reload/budget browser case then passed using Vite 8.4.1,
without page errors (12.9 seconds including server startup and cleanup).
All local check processes across this package, including installation and earlier
failed harness attempts, total 106.6 seconds. No owned browser or server remains.

The existing #242 PR is the integration route. Its updated head and subsequent
main merge must pass the regular Node-22 CI. Human play acceptance stays separate
from these technical results.

## Management prototype handoff and integration — 2026-12-07

Owner: **CA - Orchestrator**, chat `01a1d1a6-db8c-7212-a39f-4fc97f1ef979`.
The mechanics chat `01a1aae7-13d4-72b3-bac2-1b0ffbcb6a2c` has completed its
handoff and may be archived; no implementation work remains assigned there.
The user continues test feedback and play acceptance in another chat.

The isolated branch `codex/cafe-management-cash`, worktree
`/Users/Heineken/.codex/worktrees/cafe-management-cash/cafe-apokalypso`, is clean
at `5035b460f6aa2099927999e70e81096a22c0ce96`. Preserve this worktree and branch.

- `4b9b392f9666d66f6f6f7fdfa26f72f62ad355d0`: remaining budget for tomorrow's
  cheapest available helper is shown during restocking.
- `5035b460f6aa2099927999e70e81096a22c0ce96`: player-started staffed counter
  service handles up to two orders, stopping at shortages or a newly triggered
  story moment.

Handoff baseline before integration: **not integrated**. On 2026-12-07, freshly fetched
`origin/main` was `35e43ef`; neither commit has a patch-equivalent there.
The main sources also lack `getTomorrowHelperBudget`, `run_staff_service` and
`hasAssignedCounterStaff`. Existing service bonuses are not this prototype.

The source chat reports 59 focused tests, TypeScript, a production build and an
isolated Day-3 Chromium case passing on `5035b46`. These are transferred historical
results, not checks rerun by the orchestrator or proof against current main.
This handoff used only source, diff, Git status and chat review; no tests/builds.

The orchestrator owns the later reconciliation with current helper bonuses,
double espresso, recovery and story gates. Do not merge the old branch wholesale
or count its old verification as integration proof. The user explicitly authorized integration of both changes on 2026-12-07 after
this handoff. The source branch remains preserved; play acceptance and publication
remain separate.


### Integration candidate (2026-12-07)

Both features are ported to current main `35e43ef`, without restoring the obsolete
DayOneInteractions renderer or merging the divergent prototype branch wholesale.
The active GuestService exposes one player-started counter action; existing manual
service and double espresso remain. Each order uses the existing single-guest
accounting, current known preference, recovery and story gates. Jana's actual free
second order updates the Day-3 observation and Day-5 impact exactly once. Stock
shortages preserve the first sale and do not spend the second action/bonus.
Restock panels share the next-day helper-budget hint, including Jana's 2-Asche
trial and the later 14-Asche fee. No price, save schema, art or seat changes.

Checks on the candidate: 41 focused tests (staff service, budget/active controls,
Day-5 staffing, second brew group, per-guest rewards, recovery preview, supplies),
TypeScript and scoped ESLint passed. Eight affected cases plus type/lint repeated
after removing a redundant local assignment. Initial prototype expectations were
adapted to the current Day-3 roster (Christa/Lukas); the restock fixture now uses
the actual day_end phase. Isolated 1024x768 touch browser passed Day-3 story pauses,
bonus accounting, keyboard start, reload, closing and the helper-budget display
in 9.4 s, without page errors. A prior 7.6-s attempt stopped on the test script's
obsolete assumption that the service panel stays open after a guest change.
All local checks together used under 30 seconds; runs capped at 150 seconds and
own browser/server cleaned up. Read-only subagent review found no blocking issue.
Full tests/build ran in normal PR CI. PR #244 was subsequently merged as
`51b7a215d23cb145e1f0b06b1d97da7cbf9ebe9b`; the main
[CI run](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/actions/runs/47803960931)
completed successfully. Human play acceptance remains open.

Migration decision: 2026-10-12. Last documentation reconciliation: 2026-10-27,
against `main` at `274133bd4bae61e4936f1cd10236181aafeb0a4b`.
This is a dated context summary, not a live issue tracker or a new test report.

## Migration decision and scope

The project owner chose **Codex as the primary workspace** for project
coordination, planning, documentation, reviews, and implementation. GitHub
Markdown and code are the durable shared context. Claude Code and other tools
may support focused tasks; the older mandatory role split is historical.

This handoff is a summary, **not a verbatim export of every chat**. The earlier
`codex-import-2026-10-12/` archive is not present on the checked `main` snapshot.
The operational handoff and a complete historical archive are separate things:
this documentation cleanup does not import the ZIP or certify archive completeness.
Do not overwrite current repository files with historical upload copies.

## Read order and authority

1. [AGENTS.md](../AGENTS.md) for execution rules and code/navigation pointers.
2. [PROJECT_CANON.md](PROJECT_CANON.md) for game identity and scope.
3. [DECISIONS.md](DECISIONS.md) for explicitly approved decisions.
4. Relevant code/tests for actual implemented behavior.
5. [QUALITY_CHECKLIST.md](QUALITY_CHECKLIST.md) and
   [ART_STYLEGUIDE.md](ART_STYLEGUIDE.md) for implementation gates.
6. [ROADMAP.md](ROADMAP.md) and task-specific documents for future work.

When documents disagree, **report the contradiction** rather than silently
changing canon. Code is evidence of current implementation, not automatic
authorization to redefine narrative canon. Read only the files needed for the
current task, not the whole documentation archive.

## Implemented baseline — verify before acting

- React + Vite + TypeScript, static browser demo, local save, no
  backend/accounts/real AI API.
- Week-one Day 1–7 core loop exists: day_start/open/day_end, action budget,
  queue, preferences, patience/walkouts, memory, resources, day-end
  ratings/overhead and décor upgrades. **Do not reinvent this loop.**
- Published demo: https://hhhhhhhhhhhh12.github.io/cafe-apokalypso/
- Main view: `App` mounts `src/ui/cafe/CafePlaceholder.tsx` and uses
  `src/ui/cafe/cafe-scene.css` for scene interactions. `CafeScene.tsx` and
  `scene.ts` still serve the lookbook.
- Day 5 staffing is shown at the assigned station in the live diorama.
  Hiring costs are visible before opening and at Day 4 restock. Shift work
  cues read the same counters as the closing recap.
- From Day 6, the register sprite opens KASSANDRA. The terminal previews
  action and patience costs, and the printed forecast stays with the shift save.
- On Day 7 the red umbrella guest is fourth in line. From that position onward
  new guests have one fewer patience step. Closing leaves a sealed letter on
  the counter. Opening it records the achievement and keeps the letter readable
  after reload, including on saves from before the envelope was interactive.
- Paula is the owner/player character. Nele's approved first appearance is
  Day 2, not Day 1; this timing is no longer an unresolved design question.
- Use `npm run test` to establish the current test count and result. Old test
  counts and old green CI runs are not proof that the current checkout passes.

## Completed migration work

| Item | Verified outcome |
| --- | --- |
| [PR #192](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/192) | Codex-primary handoff and historical orchestration notice merged on 2026-10-13. |
| [PR #186](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/186) | Onboarding/workflow alignment merged on 2026-10-16. It is not an open overlap to resolve. |
| Nele timing | Approved on 2026-10-14 and reflected in the current project canon: first appearance on Day 2. |

Historical integration note: the migration review recorded PR #190's live-control
implementation on `main` in commit `9c60669`; the redundant PR was closed without
merging. Do not repeat that implementation from an old handoff prompt.

## Current work selection

The current character direction is [Lukas as a JRPG hero off duty](art/LUKAS_OFF_DUTY.md).
The user approved the standing concept on 2026-11-17; it is now installed.
The user approved [all four character boards](art/OFF_DUTY_CAST_REVIEW_20261117.md)
on 2026-11-17 and authorized autonomous adoption, preserving the diorama and seats.
The [current character sheets](art/CHARACTER_SHEETS.md) record source assets,
identity constraints and pose-specific approval boundaries. The June roster is
historical. Eleven guest cutouts and three staff portraits now follow these
approved designs; seated assets and anchors are preserved. The overall human
play impression remains separate from technical proof.


### Direct guest interaction (2026-11-16)

The single order button now covers the visible guest body instead of a large
floating text box. A compact, tappable card beside the figure shows drink,
recovery and patience; an exclamation mark and accessible description retain
the walkout warning. The existing entry button and focus-return path are kept.
The card avoids the shelf, machine and register controls without changing the
approved figures, fixed chairs or world anchors.

Based on `af16ce9`: 24 focused display/control/recovery tests, TypeScript and
scoped ESLint passed. The isolated iPad touch route completed Days 1–7, goals,
KASSANDRA and the letter (89.8 s). A subagent found a shrinking patience row and
minimum-width centring issue; both were corrected. Final focused browser checks
passed at 1024 and 390 px on Days 2/4/6/7: body/card taps, Enter, focus return,
visible patience-pip width, 44-px minimum targets and no station-control overlap
(3.7 s). Including earlier attempts and a corrected patience fixture, this local
package used under 115 s. Artwork approval remains separate.

### Affordable escape from an empty pantry (2026-11-16)

At closing, only when tomorrow has no sellable recipe and the automatic replacement
basket is unaffordable or still unhelpful, suggest one coffee bean if its regular
0.8-Asche cost is available after overhead. Affordable useful baskets, manual
quantities and skipping remain unchanged. No free stock or new prices are added.
The correction is based on `6d744f4`; 79 focused management tests, TypeScript and
scoped ESLint passed. An isolated iPad-size browser confirmed the untouched default
at exactly 0.8 Asche and completed the next sale (2.0 s). Total local checks,
including a corrected closing-state test fixture, stayed below 10 s.

### Recovery forecast at the order (2026-11-16)

`RecoveryHearts` shows present hearts and plus-marked forecast hearts in both
the queue and service panel. It uses the same current/restored values as service;
the accessible label makes successful service conditional. The actual earned
reward remains separate. No save, artwork or chair-anchor changes are involved.
Focused recovery/display checks (25 cases including the corrected service-only
SSR fixture), TypeScript and scoped lint passed. An isolated iPad touch run
checked one versus two forecast hearts before/after wiping, actual healing,
reload and reduced motion in 22.9 s; total local checks stayed below 30 s.
Resolved on 2026-11-17: the user approved the new standing Lukas counterpart;
the seated figure and its anchor remain unchanged.

### Approved room restored for the whole week (2026-11-16)

The user explicitly reconfirmed `outfit-selection-20261105.png` and instructed
its adoption on Days 1–7, preserving the approved figures and chair positions.
The authority is the Nov-5 six-person approval (`9d59d10` geometry/assets,
`448f8c6:docs/art/OUTFIT_SELECTION_20261105.md`), not the later v07 experiments.
`approved-cafe.css` now supplies the compact v12 room throughout the week.
`approvedSeats.ts` keeps Meda/Lukas left, Mira/Christa right, Nele/Fatou at the
front-right group (legacy ID `back`). Christa and Nele use their v04 outfits.
Runtime seating still requires actual service history and excludes queued guests.
The same fixed table is used for cleaning and recovery: Lukas's bonus now belongs
to his left table. Cleaning it after Kemal and Nele leaves the fourth action for
Lukas on Day 2. Old save data is preserved; no new save schema is introduced.
Earlier v07 visual findings below are historical and do not supersede this approval.

Verification on the working candidate based on `4e4f839`: 150 focused tests
(guest display, management, diorama, brew group, KASSANDRA, recovery and save
regressions), TypeScript and changed-file ESLint passed. Isolated 1024×768 browser:
full Day 1–7 route including goals, brew-group install, KASSANDRA, letter/reload
and empty-stock fallback passed in 90.9 s; Day-2 cleaning/recovery and reload
passed in 22.4 s with movement enabled and reduced-motion coverage. A separate
six-guest review fixture verified all six approved contact anchors within 0.02 px
and scale 1:1 in 1.2 s; it is a visual fixture, not an invented gameplay history.
Including failed checks and focused repeats, local checks took under 130 s total.
The moving queue uses centred animation and enters behind the fixed chairs.
No native build, installation or publication is included in this change.


Nele arrival correction (based on `0c5529b`): the confirmed Day-2 arrival in
PROJECT_CANON and DECISIONS is now playable as the second order. Kemal remains
first and Lukas third; Day 1, Day 3, action budgets, objectives and helper unlocks
are unchanged. Nele replaces the Day-2 commuter Paula slot and prefers espresso
(one bean, with the normal espresso price). Modern saves retain their recorded
guest identities, including earlier Day-2 Paula visits. Saves without identities
still use the existing conservative roster-prefix fallback.
Verification: 80 focused narrative, guest-display, save and week-one balance
tests, TypeScript and changed-file lint passed (1.8 seconds). An isolated
1024×768 touch-browser route from Day 1 reached Nele's Day-2 order, reloaded,
served her, then checked Lukas's recovery (23.5 seconds, no runtime errors).
The first full PR CI caught four stale Day-2 Paula assertions in the legacy
guest-transition tests. Only those identities were corrected; all six movement
cases then passed locally, including reduced motion and rapid serving.

Service preview follow-up (based on `4d48523`): missing recipes now show the
actual substitute, its income after the existing reputation penalty, and the
penalty before committing an action. A recipe with no substitute says “No sale”
and promises no income. Unavailable preferred recipes are no longer highlighted
as suggested. Existing substitution and failed-order rules remain unchanged.
Verification: 92 focused announcement, brew-group and management tests,
TypeScript and changed-file lint passed (2.0 seconds). An isolated iPad browser
compared the shown replacement price with the actual shift ledger and checked
no-sale money/customer/action changes (22.2 seconds). No runtime errors.

Recovery feedback follow-up (2026-11-16, based on `adc9147`): the counter
briefly shows the actual newly earned heart count, including combined service.
The header keeps the shift total without a reward animation or a plus sign.
Loading a save and changing days do not replay rewards. Reduced motion keeps
the badge readable without movement. Verification on this patch: 12 focused
guest/feedback tests, TypeScript and changed-file lint passed (2.4 seconds).
An isolated 1024×768 touch-browser run passed Day 1–2 service, clean-table
recovery, reload without reward replay and reduced-motion feedback (21.6
seconds). This is technical browser evidence, not native or visual acceptance.

Recovery seating follow-up (based on `b43e948`): the next recovering guest's
clean table carries a heart marker only when its bonus is actually available.
Lukas's existing seat follows his recorded successful service index, so earlier
walkouts do not assign him to the wrong table. Old saves without that record
retain the existing placement. No art assets or recovery rules changed.
Fourteen focused display/feedback tests, TypeScript and changed-file lint passed
(2.5 seconds). The isolated iPad browser verified clean/dirty-table cues and
Lukas's back-table placement after reload. Other characters still use their
existing seat anchors; full roster art consistency remains unfinished.
The two browser runs took 21.7 and 21.9 seconds. The settled frame exposes the
old Lukas sprite's baked-in laptop table; this remains an art defect, not a
successful visual acceptance. The table-free v02 pose in historical commit
`918b1a6` is approved only for the compact v12 room (see the review document in
`6764432`), explicitly not for v07. Do not silently transfer that approval.
The Day 2–3 waiting position now clears the occupied recovery table. A focused
23.2-second browser run measured an 11-pixel gap between the seated and waiting
sprite boxes at 1024×768; the order control also remained fully inside a
390-pixel viewport. Door, aisle and counter waypoints remain unchanged.

Use the live [pull requests](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pulls)
and [issues](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/issues), not the
October 12 PR list or the July onboarding task list. Inspect the current branch,
existing work and acceptance criteria before taking a task. Do not merge or close
unrelated work as part of a documentation cleanup.

Prioritize **validation**, not reconstruction: onboarding and clarity, balance,
consequence visibility, UI readability, screenshot/demo flow, save resilience,
accessibility, and responsive behavior. Keep visual work consistent with existing
style and approval gates. No new mechanics or broad refactors without approval.

## Historical references and remaining boundaries

- [PILOT_ASSET_INTAKE.md](art/PILOT_ASSET_INTAKE.md) is historical pilot-era
  evidence. Its references to `CafePlaceholder.tsx`, old asset positions and
  early character descriptions are not current implementation instructions.
  A separate art-documentation cleanup may retain the extraction provenance while
  replacing outdated guidance and removing personal local paths. That file is
  not rewritten by this handoff cleanup; current art approval gates still apply.
- Older orchestration and prompt documents retain historical role splits and
  implementation examples. They are not a current task queue. Use this handoff
  for the workspace decision and current code/canon for the task context.
- Audio remains exploratory and paused. Follow
  [issue #200](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/issues/200) and
  [PR #201](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/pull/201) for the
  separately proposed audio reference; PR #201 was open at this reconciliation.
  Its Suno/GarageBand/DAW ideas are not an approved final pipeline or permission
  to produce or integrate audio. Recheck its live status before acting.

## Workflow and compact handoff

- Use a scoped branch/PR per change; do not commit directly to `main` for
  routine work. Keep parallel agent sessions in separate working directories.
- State purpose, allowed files, prohibited changes, acceptance checks, and
  assumptions. Keep documentation, code and art changes separate where possible.
- Report changed files, commands actually run/results, risks, and the next
  recommended step. Never infer a test result from an older document.
- End a substantial session with a short context summary: goal, branch/commit,
  confirmed decisions, completed work, checks, unresolved points and next step.
- Never auto-merge existing PRs or change game canon without explicit approval.
- Keep original chat logs, personal/local paths, raw generated asset sheets and
  secrets out of the public repository. Any future archive import requires its
  own review and must stay distinct from current instructions.

### Actionable cleaning for recovery (2026-11-17)

Based on `319c9f7`: the service hint and table heart now identify only a wipe
that actually enables the extra recovery heart while leaving this guest
serviceable. They account for the last action, walkout risk (from Day 4), stock,
the correct chair and cleanliness threshold. Jana's free wipe remains available
with one action and critical patience if its smaller cleanliness gain suffices.
Cleaning costs, earned hearts, guest artwork and chair anchors are unchanged.

Validation: 13 focused recovery tests, TypeScript and scoped lint passed; tests
compare advertised cleaning with actual reducer cleaning/service outcomes.
An isolated 1024×768 touch run checked the normal Day 1–2 route and suppressed
cues for last-action and critical-patience fixtures (23.9 s, no page errors).
Initial test fixture mistakes (Day 2 walkout assumption, Day 3 queue position,
English rather than internal product ID) were corrected. Local package checks
including failed runs and the final accessible-label regression totaled under 60 s. This is not native/device acceptance.

### Approved off-duty cast adoption (2026-11-17)

The user approved all four shown boards and authorized adoption with subagents,
keeping the diorama and seat positions. Fourteen transparent cutouts are installed:
eleven standing guests (Lukas was already adopted) and Jana/Nino/Nele workwear.
`OFF_DUTY_ASSET_PROVENANCE.json` records built-in Imagegen prompts, output names,
asset hashes and alpha bounds. Originals were copied unchanged, not flattened
from raw boards. CSS normalizes apparent standing size inside existing slots;
helper pictures remain proportional and no longer appear miniature.

Bohn's oldest standing pose follows the new board; other ages and seated poses
remain. His following queue position now uses the same age source as the front.
The lookbook uses the new Nino portrait throughout entrance rather than flashing
the old walk sheet; correct standing keys are separate from legacy visibility
keys, preserving the no-duplicate-seat guard for Grau and the umbrella woman.

Verified on the candidate based on `cc4bfc4`: 43 focused guest/diorama/Bohn tests,
TypeScript and scoped lint passed. The additional Nino portrait regression passed
with its 13-case module. The first run caught the lookbook visibility-key mismatch,
which was fixed before the final checks. A 1024×768 isolated browser checked all
12 standing identities, three helper portraits and six chair contacts (4.2 s,
then 3.7 s after helper sizing). The week-one route passed all seven goals,
KASSANDRA, letter/reload, empty stock and reduced motion (90.0 s). No page errors.
All six seated PNGs, `approvedSeats.ts`, `CafeTableGuest.tsx` and `approved-cafe.css`
are byte-identical to the main baseline. All 14 new images have transparent edges
and match their recorded hashes. Total local checking including repeats and the
contact-sheet render stayed below two minutes; no native build or publication.

Lossless delivery follow-up in the same package: all fourteen adopted cutouts
plus the existing approved Lukas standing PNG have `cwebp 1.6.0 -lossless -exact
-metadata icc -m 6` runtime exports. Decoded RGBA bytes match each source exactly.
Combined runtime images shrink from 22,758,279 to 14,229,688 bytes (37.5%). Source
PNGs remain for provenance; active imports/CSS use WebP. No appearance, geometry,
save or game-rule changes. The cast browser check is repeated for decoding and
loading the final URLs; the unchanged seven-day mechanics are not replayed again.
The final WebP sources passed the same 43 focused tests and TypeScript (1.3 s),
and all-identity/seat browser checks (4.2 s). Encoding plus byte-equality checks
used 10.7 s. Overall local verification including exports stayed below three
minutes for the package, within the original 15-minute budget.
The lookbook gallery now includes WebP runtime files and excludes their retained
PNG sources, preventing duplicate artwork in the web build. Its standalone
browser page lists all 15 exports without PNG duplicates (3.7 s); scoped lint
and TypeScript passed (0.9 s). Total package verification remains below 3 minutes.

### Compact helper contribution cues (2026-11-17)

Approved cast adoption is on main via PR #232, merge `09554975a157888366aad2cfeb914e155965e8fc`;
its actual main CI and CodeQL passed. Follow-up based on that commit replaces
Day-5 helper sentences with at most two compact effect cues: checked/solid means
recorded work, clock/dashed means still available. Existing recap data supplies
all values; full contributions and stock conditions remain in the disclosure.
No new rewards, costs or service rules. Barista/counter/service helper portraits
move within the right counter area to clear guest faces and action controls.
The approved room, seated assets and chair anchors are unchanged.

A real 44px-minimum button supports touch and keyboard, mouse hover can reach the
details, and Escape/outside interaction dismisses them. Read-only subagent review
caught hover-versus-click and unfocused Escape cases; both were corrected.
Final targeted verification: 13 helper cue/recap tests, TypeScript and scoped lint
passed (2.4 s); isolated 1024x768 touch browser checked five roles, dirty-table
controls, hit-area collisions, Enter/Escape, touch toggling, outside dismissal,
mouse toggling and hover persistence (4.6 s). No overlaps with other scene buttons
or page errors. Local package checks including iterations stayed below one minute;
each process had a 150-second watchdog. This is browser evidence, not native or
new visual acceptance. No device build or publication was performed.
The final CSS adjustment also right-aligns the service detail panel, keeping it
inside the room. The same five-role browser now asserts disclosure bounds as well
as the interactions above and passed in 4.9 s. Package checks remain under one minute.
Regular PR CI then caught three older Day-5 tests still expecting the retired
text labels. Their reducer assertions remain; display checks now assert available
versus completed icons and accessible contribution wording. All five cases in
that module plus its lint passed (1.5 s); full validation remains with GitHub CI.

### Recovery cues and distinct double-service guests (2026-11-17)

Follow-up to main `e4eb066`: room upkeep now carries the same extra-heart cue as
wiping a table when it can actually enable a second recovery heart. The forecast
requires a clear service table, sufficient cleanliness after one paid tidy action,
a remaining serve action, safe patience and available stock. Jana does not make
room upkeep free. No new cleaning/recovery rules or geometry changes.

Read-only subagent review also identified Day-4 queue positions 3 and 4 resolving
to Herr Grau. The visible queue correctly showed only one identity, but double
espresso counted him twice. Its selector now requires distinct guest identities;
the reducer uses the same gate, leaving stock/actions/recovery unchanged on refusal.
Single service remains available. Existing distinct-guest double service is retained.

Verification on this candidate: 36 focused recovery/brew-group/guest-display tests,
TypeScript and scoped lint passed (2.7 s). An isolated 1024x768 touch browser checked
room tidy from 38 to 50 cleanliness, two actual recovery hearts, reload persistence,
last-action and critical-patience gates, disabled duplicate-Grau double service and
successful single service (2.5 s). No page errors. Each run had a 150-second watchdog;
package total under 10 seconds. Diorama, approved cast and seat anchors unchanged.

### Personal recovery reactions (2026-11-17)

Candidate based on main `550ba9e`: the six recovery-capable visitors now have a
brief recovery reaction replacing their ordinary serve line after successful
service. Lukas's checkpoint remark ends in a pause rather than another browser
tab; the other gestures stay within existing character motifs. No added dialogue
panels, lore explanations, rewards, save fields or art changes.

The existing floating heart reward now names the newly recovered visitors from
actual served history. Combined service retains both names, while mounting a
saved shift does not replay its total. Unknown pre-history saves retain the
existing conservative fallback; walked-out visitors are not reconstructed.
Day-4 text reactions are suppressed when the named heart reward already explains
the service, preventing stacked bubbles observed during visual inspection.

Final scoped checks: 44 recovery/voice/brew-group/guest-transition tests, TypeScript
and affected-file lint passed (3.1 s). Isolated 1024x768 touch browser verified
Lukas's named reward, room bounds, no overlapping reaction, reload without replay,
actual Meda-plus-umbrella double service retaining both names and fitting the room
(3.1 s). The first added Day-7 case used a wrong roster position and timed out;
only its fixture was corrected against days.ts before the successful repeat.
All local checks including iterations used under 30 seconds, each process capped
at 150 seconds. No native build or publication. Approved room/figures/seats unchanged.
Final read-only review caught first-reaction loss in helper service and an old-save
history-length rebase after a walkout. Recovery reactions are now collected only
for successful serves; the feedback baseline also follows history-only changes.
The 18 affected recovery cases, including partial stock failure and legacy history,
plus TypeScript/scoped lint passed after these corrections. Substitution warnings
intentionally retain priority over prose reactions; named heart feedback still
identifies recovered guests. Local package checks remain below 45 seconds.

### Per-guest helper rewards (2026-11-17)

Based on main `8a1040e`: guest appreciation, decor atmosphere and better-beans
rewards now run inside the successful guest-service loop. Previously a helper's
extra order left only the last guest eligible. Existing formulas and daily caps
remain; the first reward updates reputation before the next sale's income.
Reaction lines retain both guests' results, and a stock failure after the first
order preserves its earned reward. Appreciation prose now reports the actual
meter gain rather than a hardcoded +2 when only +1 fits the daily cap.

The regression reaches Day 5 normally: Jana service, six beans, initial room
cleanliness 49, three upkeep actions causing Kemal's walkout, two espressos for
Paula/Lukas, then the last action serves Grau/Meda. Grau's handfilter earns +2;
combined income, reputation and consumption match two single serves. Extra cases
cover the remaining daily cap, meter maximum and only enough beans for Grau.
Read-only subagent review confirmed unchanged single-service formulas and caps.
Initial focused service/recovery suite: 101 passed. After the display correction,
83 affected reward/management cases, TypeScript and scoped lint passed. Total
local check time under 10 seconds; each command capped at 150 seconds. Full tests
and build belong to regular CI. No art, geometry, save schema or native changes.

### KASSANDRA value cue and integrated week checkpoint (2026-11-17)

Based on main `8d23c98`: KASSANDRA now gives a coarse stock-risk/covered cue before
printing. Concrete recipes and missing ingredients remain on the receipt. Both
use one stock projection; the value cue advances the queue if consulting will
cause a walkout. No-action states omit the cue and keep printing disabled.
Read-only subagent review confirmed preview/reducer parity and the early-refund
boundary. The register's native touch flash no longer paints over the new panel;
its explicit keyboard-focus outline remains.

Visual inspection of the first complete run found a live heart reward briefly
covering the delivered letter after closing. Recovery feedback now exists only
during the open shift; closing removes it and remounting cannot replay saved hearts.
The envelope remains the same direct accessible control with its arrival animation.

Verification: 83 KASSANDRA/management cases plus TypeScript/scoped lint initially
passed (1.9 s). After the visibility correction, 29 terminal/guest-display/recovery
cases plus TypeScript/scoped lint passed (2.6 s). The final isolated 1024x768 touch
browser completed all seven daily goals, the machine upgrade, KASSANDRA via its
register sprite, the sealed envelope via the café, opening it, reload and rereading,
empty-stock closing and reduced motion, without page errors (91.1 s). This repeats
the earlier 91.3-second full route after the visual corrections. A focused envelope
case waits for its finite delivery animation, verifies visible paper and no heart
overlay, then opens it successfully (2.7 s). Two register-overlay inspections used
1.7 s and 1.2 s. Total local verification below four minutes; every run has a
150-second watchdog and cleans up its own server/browser. Art and seat files unchanged.

This is an integrated browser-game checkpoint, not native-device testing, a new
signed iPad package, App Store release or a new user visual acceptance. The earlier
iPad build remains on its explicitly retained version. Regular GitHub CI verifies
the complete suite and web build for the exact PR and actual main merge.

### iPad portrait helper-detail verification (2026-11-17)

The native Xcode configurations explicitly allow all four iPad orientations.
A focused 768x1024 browser check on main `176976b` confirmed five helper roles,
44px targets, no action collisions or horizontal overflow. With root text enlarged
from 16px to 20px, Nele's marketing detail extended 30.5px above the clipped scene.
Its disclosure now opens below its unchanged symbol instead of above it. All
portrait positions, artwork, room and seating geometry remain unchanged.

After the CSS-only correction, isolated runs covering all five helper roles passed
at 1024x768 (4.9 s), 768x1024 (5.2 s), and 768x1024 with 25% larger text (5.0 s).
Checks include complete detail bounds, target sizes, scene-button collisions,
Enter/Escape, touch toggling, mouse toggling, outside dismissal and hover persistence.
No page errors. Initial diagnosis plus repeats totaled under 35 seconds, including
parallel runs counted separately; each had a 150-second watchdog and cleaned up
its own server/browser. No native build or physical-device claim.
