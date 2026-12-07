# Decisions

## DECISION: The first cup introduces the strange café during service

**Status: RESOLVED — Day 1 direction confirmed on 2026-11-12.**

The first successfully served coffee triggers “Rückwärts” directly at the
counter. The steam rises, pauses and returns to the cup as the crema contracts.
The camera stays fixed. The machine's “Good morning” after closing returns to
the same story thread. In-game visual acceptance remains open.

## DECISION: Freelancerin Mira renamed to Nele + save-state-persistent character concept

**Status: RESOLVED — user-approved (2026-06-03).**

The character previously named "Mira" is renamed to **Nele** across all docs and code. Reasons:

- "Mira" and "Meda" are phonetically too close. The docs already warned "do not merge them" repeatedly; a name change removes the confusion risk permanently.
- Nele is deliberately unremarkable — fitting for a character whose nature is anything but.

**Nele's canonical concept (approved):**

Nele is a **save-state-persistent** character. Where all other guests are re-initialized each café week, Nele persists across runs. She has been here before — in previous weeks, previous collapses, previous versions of Day 1. Her dry humor about the café being "authentic" is recognition, not observation.

- KASSANDRA does not classify her. Her entry is blank, missing, or produces an error. This is intentional and must not be "fixed."
- Her line *"The café is authentic. I am not sure whether that is good."* has a double meaning: she has seen many versions of this café.
- Long-term: what KASSANDRA marks as `[REDACTED]` in its boot sequence may be Nele.
- Nele first appears on **Day 2**, not Day 1. This timing was confirmed by the user on 2026-10-14 and supersedes the earlier permission below. Her presence remains low-key; no meta-reveal in Week 1. The 2026-06-03 decision permitted a Day 1 appearance but did not require one.

**KASSANDRA boot hook (approved):**

The KASSANDRA boot screen shown before Day 1 gameplay includes the line:

> Previous runs: [REDACTED]

This is the earliest "not another idle game" signal. It costs nothing, requires no explanation, and immediately establishes the roguelite/meta layer. No further context is given on Day 1.

**First autosave toast (approved direction):**

The first autosave should read *"Reality has been checked in."* rather than a generic "Game saved." This supports the Memory Ledger flavor established in `GAME_DESIGN.md` and signals the game's tone before the player has done anything unusual.

## Core Concept

Café Apokalypso is a cozy-absurd solo management game for the web.

It is positioned as a cozy-absurd café management soft-roguelite.

The player starts with a seemingly normal small café. Early gameplay focuses on micromanagement: taking orders, preparing drinks, cleaning tables, buying ingredients, setting prices, and running small advertisements.

Over time, guests, events, and systems become increasingly absurd, mythological, AI-driven, and apocalyptic.

## Progression

The game shifts from early micromanagement to later macromanagement.

Early:
- direct café operations
- individual guests
- basic economy
- cleaning
- simple inventory
- first advertising

Later:
- hiring staff
- delegating tasks
- staff roles and shifts
- advertising strategy
- careful economy
- expansion
- apocalyptic incidents
- mythological guest segments

## Main View

The main gameplay view is a small, charming, full pixel café in a light 3/4 diorama perspective.

Rejected as main view:
- side view
- pure dashboard
- spreadsheet-like management UI

Side-view scenes may be used later for special missions, basement encounters, deliveries, or rare event sequences.

## MVP Direction

The MVP should cover the first seven in-game days.

The café should initially feel normal. The absurdity should enter gradually through small anomalies, strange guests, odd system messages, and eventually the first explicit apocalyptic hint.

No real AI API in the MVP.
No backend.
No accounts.
No tracking.
Local browser save only.


## Decision: Café Apokalypso as a Soft-Roguelite

Café Apokalypso is positioned as a cozy-absurd café management soft-roguelite.

The core structure is built around repeated café weeks. A week functions as a run: the player manages several in-game days, makes economic and operational decisions, responds to guests and events, and reaches an end-of-week apocalyptic pressure point.

Failure should be soft rather than punitive. A failed or unstable week should not erase all progress. Instead, reality may partially reset while KASSANDRA preserves selected memories, unlocks, guest knowledge, upgrades, or forecasts.

The first seven-day MVP remains valid and is treated as the first playable café week / first run. The Day 7 apocalyptic letter becomes the reveal that the café is part of a larger repeating crisis structure.

Design implications:

- no hard permadeath
- no full punitive reset
- repeated weeks with changing conditions
- persistent KASSANDRA memory as meta-progression
- unlockable recipes, staff options, guest knowledge, forecasts, and start bonuses
- humorous failure and reset states
- management remains the core, roguelite structure provides replayability and escalation


## Decision: Tooling and Project Orchestration Workflow

Café Apokalypso uses a split project workflow:

- GitHub is the operational center for concrete work packages, implementation tracking, review status, and technical task control.
- ClickUp may remain a human-readable overview layer, but it is not canonical.
- Repository Markdown files remain the canonical source of truth.
- GitHub Actions will be used as the quality gate once code exists.

ClickUp is used for:
- readable project overview
- roadmap and priorities
- task status
- review status
- ideas parking lot
- tool assignment
- pitch / application tasks

The repository remains canonical for:
- decisions
- MVP scope
- game design rules
- content bible
- technical workflow
- AI handoffs

A decision or idea that exists only in ClickUp, a GitHub Issue, a Pull Request discussion, or a chat is not canonical yet. It becomes binding only after it is documented in the relevant repository Markdown file, especially `docs/DECISIONS.md`, `docs/MVP_SCOPE.md`, `docs/CONTENT_GUIDE.md`, `docs/WORKFLOW.md`, or `docs/AGENT_ORCHESTRATION.md`.

### Decision: GitHub as Operational Center

GitHub is the operative center for Café Apokalypso.

GitHub Issues are used for actionable work packages, including implementation tasks, bugs, test coverage, accessibility checks, security checks, art review tasks, documentation updates, and AI tool handoffs.

GitHub Projects may be used for planning and status. Pull Requests or commit groups document concrete repository changes.

Broad placeholder issues should be closed once their baseline work is implemented. Follow-up work should be tracked as focused issues with clear acceptance criteria.

New GitHub Issues should use clear, non-numbered titles and include goal, context, acceptance criteria, relevant docs, verification steps, and out-of-scope items.

Issues that are ready for implementation should be labelled `codex-ready` or `claude-ready`. Issues with unresolved design, product, scope, or art decisions should be labelled `needs-decision`.

GitHub does not replace the Markdown documentation. If an issue leads to a meaningful design, architecture, MVP, art, content, or workflow decision, the related Markdown documentation must be updated before the issue is considered complete.

AI tool roles:

- ChatGPT acts as creative director, product owner, reviewer, and orchestration layer.
- Claude Code is used for repository structure, documentation, architecture, refactoring plans, and larger cross-file reasoning.
- Codex is used for concrete implementation tasks, feature work, tests, bug fixes, and focused pull-request-style changes.

Guest concepts, dialogue variants, event ideas, and tone experiments enter the project documentation or game data after review and approval.

No additional coding AI agent will be added during the early MVP setup. Additional tools may be used later only for independent review, specialized asset work, or clearly isolated support tasks.

Current ClickUp structure:

- Folder: `Café Apokalypso`
- List: `MVP Smoke Demo`
- List: `Game Design & Content`
- List: `Art / Sound / Mood`
- List: `Tech / Repo / Deploy`
- List: `Backlog & Later`


### Decision: Week 1 Vertical Slice Structure

The first playable vertical slice covers the first seven in-game days of Café Apokalypso.

The first week starts as a nearly normal café management game. The player learns direct café operations first: taking orders, preparing simple products, cleaning tables, managing basic resources, adjusting prices, choosing a daily offer, running simple advertising, and hiring temporary help.

The mythological/apocalyptic layer is introduced gradually through subtle anomalies rather than explicit fantasy guests. The first week ends with an official letter stating that the café has been mistakenly registered as apocalyptically relevant caffeine infrastructure.


The weirdness value exists internally from the start but only becomes visible after the end-of-week hook.

### Decision: Espresso Machine Expansion Starts on Day 4

**Confirmed by the user on 2026-11-12.** Day 4 introduces the espresso machine's
modular expansion.

**Proposed opening.** The morning queue gives the player a reason to add a second
brew group. While fitting it, the player discovers an extra connector and hears
someone on the other end knocking grounds out of a portafilter.

**Proposed modules.** The extra connector leads to a café with the same floor
plan and different opening hours. A parallel brew group can finish a second
espresso alongside a local one. When the other café closes and starts its rinse
cycle, rinse water can flow back through the connection. A second gauge marked
“BEREIT” and “DIE PUTZEN” signals the change.

- **Rückschlagventil.** Closes the connection during the rinse cycle and pauses
  the parallel brew group.
- **Tassenanker.** Keeps the cup and its espresso in the local café when someone
  clears the tray on the other side. Takes up one spot on the warming tray.
- **Not-Aus “HIER BLEIBEN”.** Cuts the connections to the other café until
  closing. The original brew group keeps serving coffee.

The safeguards can be expanded too. A buffer tank can supply two shots while
the valve is closed. A manifold can share that reserve across multiple brew
groups, with priority set before opening. Each branch can take further modules.
Eventually the small service hatch opens onto an entire machine room.

**Playable first step.** From Day 4, inspect the machine during an open shift
and optionally fit the second group for free. The connector discovery appears
in the shift log. The group can brew two espressos for two consecutive guests
in one action once per shift, using the beans for both cups. The Day 4 goal
remains one neighbourhood flyer and two guests served. Later modules and
their costs remain open.

### Decision: Early Pacing Must Not Feel Slow

Café Apokalypso should not spend too long as a completely normal café simulation.

The first week remains grounded, but every in-game day should introduce at least one meaningful new element:

- a new mechanic
- a new guest behavior
- a new management option
- a new upgrade
- a new advertising option
- a first delegation/staff option
- a narrative anomaly
- a visible change in how the café feels

The first explicit apocalyptic hook appears by the end of day 7. After week 1, escalation may become faster and more visible.

### Decision: Café View Remains the Emotional Anchor

The café itself should remain the central emotional and visual anchor throughout the game.

Later management systems must grow around the café view rather than replace it. Staff panels, advertising, financial planning, expansion, KASSANDRA forecasts, and apocalyptic systems should be layered onto or accessed from the café, not turn the game into a pure spreadsheet or dashboard.

### Decision: Side View Is Reserved for Special Scenes

Side-view presentation is not used as the default gameplay camera.

It may be used later for special missions, event scenes, basement encounters, backdoor deliveries, dream sequences, or rare apocalyptic incidents where a more staged presentation helps the moment.

### Decision: KASSANDRA Starts as a Cash Register Update

KASSANDRA begins as a seemingly normal cash register / business analytics update, not as an obvious oracle from the start.

Its early behavior should feel plausible enough to belong in a café management tool while being slightly too confident, oddly specific, and increasingly inappropriate.

Early KASSANDRA examples:

- demand prediction
- automatic offer analysis
- target group optimization
- customer classification
- dry mortality-related observations

KASSANDRA should become stranger over time, eventually connecting the café economy to prophecy, weirdness, and apocalyptic operations.

### Decision: No Real AI API in the MVP

The MVP must not use a real AI API.

All AI-like behavior, including KASSANDRA forecasts, strange classifications, and oracle-style messages, is simulated through authored content, deterministic rules, and controlled randomization.

This keeps the MVP stable, testable, inexpensive, privacy-friendly, and safe to host as a static web app.

### Decision: Data-Driven Content

Guests, products, events, upgrades, advertising campaigns, staff options, achievements, and scripted messages should be data-driven wherever possible.

The goal is to make content easy to extend without rewriting core game logic. Claude, Codex, or future contributors should be able to add a new guest, product, upgrade, or event by editing structured data rather than changing multiple UI components.

### Decision: Later Localization / i18n

Multilingual support is planned for later but is not part of the MVP.

The MVP may initially use direct German or English strings as needed, but the architecture should not block later localization. Before translation work begins, user-facing content should be migrated into i18n keys and language files.

Planned future structure:

- `src/i18n/de.json`
- `src/i18n/en.json`
- additional languages later

### Decision: Management Arc

The core management arc is micro to macro.

At the beginning, the player performs direct café work manually. Later, the player increasingly manages systems: staff, roles, shifts, advertising, supply chains, pricing, expansion, strange guest groups, and apocalyptic incidents.

The player should feel this transition through gameplay, not only through story text.

### Decision: Staff own their assigned work

The user confirmed that hired staff should handle routine work in their assigned area independently. During a well-run shift, the management game centers on balancing resources, income, and spending. The user leads story elements, and Codex can lead implementation of the management mechanics. The pace of an open shift remains a design question.

First implementation slice: the restock controls preview whether the remaining cash can cover the cheapest helper available the following day. This connects two existing choices, restocking and hiring, without changing prices or staffing rules.

The user confirmed a player-started counter-service prototype. During an open shift, a helper assigned to service or counter work can handle up to two orders per start. The prototype uses the existing action budget and can use the helper's existing extra order for the second sale. It pauses before a sale blocked by stock or capacity, and after a sale that triggers a story event. The player can read that event in Today and ledger. This decision covers the prototype's pace.

### Decision: Week 2 Escalates Faster

Week 2 should not simply repeat week 1 with more numbers.

After the first official apocalyptic hook, week 2 should introduce stronger signs that the café is changing:

- visible weirdness
- daily KASSANDRA forecasts
- at least one clearly strange guest interaction
- first small apocalyptic incident
- stronger delegation or staff progression
- first visible café alteration caused by weirdness or system upgrades


### Decision: Art Review Sheets Before Final Asset Production

Café Apokalypso uses visual review sheets before final asset production.

Final visual assets should not be produced directly from loose prompts. Major visual directions must first be documented, reviewed, and approved through the appropriate sheet type.

Required review sheets:

- Character Sheets for major guests, staff, mythological visitors, AI-oracle entities, and authorities
- Level-/Day-Sheets for the first seven MVP days and later major progression beats
- UI Sheets for main gameplay screens, panels, popups, and day-end views
- Asset Sheets for recurring café objects, resource icons, props, and event items
- Weirdness-Escalation Sheets showing how the café moves from normal to subtly impossible to visibly apocalyptic
- Moodboard Sheets comparing approved and rejected visual directions

Approved visual decisions are copied into `docs/ART_STYLEGUIDE.md`. Art process and production rules are maintained in `docs/ART_PIPELINE.md`. Review material and sheet drafts live in `docs/art/`.

## DECISION: Diorama Projection — Front-3/4 (Stage Base v04)

**Status: RESOLVED — Option (A) chosen by the user (2026-05-31).**

The canonical main view stays **front-angled 3/4**. The corner-isometric **Stage Base v03** is to be **replaced** by a projection-correct **Stage Base v04** generated in front-3/4. Until v04 is produced, reviewed, and integrated, v03 remains in the repo as a **provisional** placeholder (the front-3/4 CSS props and fallbacks stay authoritative). Options (B) re-canonize to isometric and (C) keep the hybrid were **not** chosen.

Next steps (tracked):
- Generate Stage Base v04 to the spec in `docs/art/PILOT_ASSET_INTAKE.md` → "Stage Base v04 — front-3/4 generation brief" (external pixel tool, e.g. PixelLab).
- Once approved in the asset inbox: extract/clean per `PROMPTS.md` → `R-EXTRACT`, then integrate/replace v03 per `R-STAGE`.

The original conflict and the options considered are preserved below for the record.

---

A conflict existed between the canonical main-view rule and an experimentally integrated background asset:

- `docs/ART_STYLEGUIDE.md` and `docs/art/CAFE_DIORAMA_DIRECTION.md` mandate a **front-angled 3/4 diorama** (camera angled from the front-left; top + front faces of props visible).
- The integrated **Stage Base v03** (`assets/backgrounds/placeholder-cafe-stage-base-v03.png`) is a **corner-isometric (diamond-room)** projection.

The repository therefore currently renders a **provisional isometric background underneath front-3/4 CSS props**. This was accepted **experimentally** (a feel test only — see `docs/art/PILOT_ASSET_INTAKE.md`, "Stage Base v03 — experimental/provisional integration"). It is not a final art-direction decision and the projection mismatch causes imperfect alignment (the painted vs. CSS counter can read as slightly doubled).

Options considered:

- **(A) Regenerate Stage Base v04 in front-3/4.** Keep the canonical front-3/4 direction; replace v03 with a projection-correct background. — **CHOSEN.**
- **(B) Re-canonize to isometric.** Change the canonical main view to corner-isometric and update `ART_STYLEGUIDE.md` + `CAFE_DIORAMA_DIRECTION.md` (and re-fit the CSS props) accordingly. This would have been a main-view direction change. — Not chosen.
- **(C) Keep the hybrid.** Accept the isometric base under front-3/4 props as-is for the slice. — Not chosen.

Note on Option A: v04 generation is a candidate for an **external pixel tool (e.g. PixelLab)** rather than a general image model. Target spec: **text-free, landscape orientation, clean alpha (real transparency), empty room (no baked-in props/guests)**, following the existing intake workflow in `docs/art/PILOT_ASSET_INTAKE.md`.

Claude Code/Codex may implement placeholders, asset metadata, folder structure, and rendering components before final art exists. They must not introduce final artwork, canonical character designs, a different main-view perspective, or major visual direction changes without documented user approval.

---

## DECISION: Café Fail-State + Reputation-Scaled Income + Earlier Helpers

**Status: DECIDED — user-approved (2026-06-01). Implemented in `feat/fail-state-and-stress-balance`.**

Adds real loss conditions and economic pressure to the week-one loop. These are deliberate gameplay/balance changes (approved by the user before implementation, per `PROJECT_CANON.md` decision-making rule).

### Fail-state
- **Money reaches 0 → immediate closure.** Checked after every action (the till is empty; the café cannot operate). `closureReason = "money"`.
- **Reputation reaches 0 → 2-day grace period.** The first day-end at zero reputation is a warning; a second consecutive zero-reputation day-end closes the café. `closureReason = "reputation"`.
- A closed café blocks all actions except reset; the UI shows a closure banner with a "Start a new café" button.
- New `GameState` fields: `cafeClosed`, `closureReason`, `reputationZeroStreak`. Save schema bumped **v5 → v6** (old saves start fresh).

### Reputation-scaled income
- Sale income scales with reputation: `factor = 0.6 + 0.4 * (reputation / 100)` (60% at reputation 0, 100% at reputation 100). Lower reputation → less money per sale, which ties the reputation fail-state to the economy.
- **Starting reputation raised from 1 → 25** so a fresh café has a small buffer (and starts at ~70% income).

### Earlier helpers + solo-floor stress
- **Helpers can be hired from Day 3** (was Day 5). They still cost money per day (`dailyCost`), deducted when the day opens.
- **From Day 4, running a day with no hired helper adds +10 end-of-day stress** (with a flavor line). This makes the helper choice a real tradeoff: money saved vs. steeper stress.

### Tunable values (chosen as sensible defaults; adjust in `management.ts` / `gameState.ts`)
- `STARTING_REPUTATION = 25`
- income factor range 0.6–1.0
- solo-floor stress penalty: +10 from Day 4
- reputation grace: 2 consecutive zero days
