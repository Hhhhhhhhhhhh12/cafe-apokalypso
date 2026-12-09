# Morning intro — review candidate, 2026-10-10

User-selected direction: a short visual scene with few text lines, addressing
someone taking over the café, warm with a quiet hint of unease.

This isolated candidate reuses the existing approved Day-1 renderer and sprites.
The café fades into morning light; no new image assets or prop positions are added.
The story remains in second person and invents no recoverable past or family history.
German is the initial candidate language; the surrounding game remains English.

| Start | Caption |
| --- | --- |
| 0 s | Dark room frame, no caption |
| 0.9 s | Draußen wird die Stadt wach. |
| 5 s | Du wolltest ein Café eröffnen. / Jetzt ist es deins. |
| 10 s | Für einen Moment fühlt es sich an, / als hätte dieser Ort auf dich gewartet. |
| 15.5 s | Erst einmal Kaffee. |

The final light transition settles at about 18.5 seconds. The last frame waits
for “Café betreten”. “Überspringen” and Escape dismiss the intro at any time.
The existing acknowledgement, reset and fresh-run rules remain in App.
Only the café is mounted during the intro: no management panels or active
background gameplay. The displayed café is inert and decorative to assistive
technology; the caption region announces each line. Reduced-motion preferences
disable fades. No sound is added in this candidate.

## Review state

Prepared and locally browser-checked after the user's explicit “ja” on
2026-10-10. Still not visually approved, integrated or published.

The candidate at 2581964 received three CSS corrections during review: hide the
inherited café heading with the required selector specificity, remove the light
reserved scrollbar gutter during the intro, and override the inherited mobile
minimum room height only inside the intro to preserve its 16:9 proportions.
The correction commit is recorded in Git history.

Approved browser check (Chrome, temporary isolated contexts):
- Desktop 1280×1400: intro-only view, skip receives initial focus, all 9 scene
  images loaded; final frame waits for the player.
- “Café betreten” hands off to gameplay; acknowledgement survives reload.
- “Reset / New Game” brings the intro back; both Escape and the skip button
  hand off correctly.
- Mobile 390×844: no horizontal overflow, skip reachable, light and text fades
  disabled with reduced motion. After the mobile correction the room measures
  350×196.875 pixels, preserving 16:9; skip still hands off.
- No browser page errors observed during the successful check.

One desktop evidence screenshot shows the third text moment. The approved
local preview runs at http://127.0.0.1:5186/cafe-apokalypso/ . Browser contexts
used for verification were discarded, so no injected user save remains.
Existing installed dependencies were reused without a new installation.

No test suite, typecheck, lint or production build was run; the approval covered
preview and the short browser interaction check. Existing intro assertions were
updated but are not pass evidence. Text/visual acceptance and any later scoped
technical checks remain separate from this browser result.

## Agent Run Protocol

Tool: Codex desktop
Model (actual / requested): GPT-6 (exact variant unavailable) / none specified;
recommended GPT-6.1-sol with medium thinking
Prompt ID: cafe-intro-20261010
Related issue / PR (ClickUp task optional): none
Start credits: not applicable
End credits: not applicable
Credit delta: not applicable
Branch: codex/cafe-intro-20261010
Commit(s): see Git history for this candidate
Files changed: IntroSequence.tsx, App.tsx, global.css, intro-outro.test.tsx,
INTRO_REVIEW.md
Tests/checks run: source/diff review; user-approved desktop/mobile browser check
with completion, skip, Escape, reset/reload and reduced motion; no test suite,
typecheck, lint or build
Result summary: short morning scene, four German caption moments, reusable café
renderer, manual final handoff
Open problems: visual/text acceptance; any later scoped technical verification
Tool's suggested next step: visual/text acceptance of the shown candidate;
GPT-6.1-sol, low thinking for small revisions
User/ChatGPT decision: visual scene and warm second-person perspective selected;
preview and short browser check explicitly approved with “ja”;
implementation remains an isolated review candidate. The coordinating integration
chat owns the shared gameplay merge; no parallel merge was started
