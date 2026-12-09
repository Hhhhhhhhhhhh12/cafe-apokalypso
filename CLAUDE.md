# Café Apokalypso — Arbeitswissen für Claude

Cozy-Management-Spiel (React + Vite + TypeScript), 7 Tage, langsam kippende Stimmung.
KRITISCHE Regel: Immer auf gescheite Diversität der Figuren achten (Hauttöne, Körperformen, Hintergründe).

> Aktuelle Übergabe und Rollen: [`docs/CODEX_HANDOFF.md`](docs/CODEX_HANDOFF.md).
> Codex ist der primäre Arbeitsbereich. Gemeinsames Projektwissen mit `AGENTS.md`
> synchron halten; werkzeugspezifische Befehle dürfen abweichen.
> Code beschreibt das implementierte Verhalten; `docs/PROJECT_CANON.md` und
> `docs/DECISIONS.md` beschreiben die freigegebene Spielabsicht. Widersprüche
> melden, nicht stillschweigend durch eine Änderung des Kanons auflösen.

## Befehle

- Dev-Server: `preview_start` mit Name `cafe-apokalypso` (Port 5173, definiert in `.claude/launch.json`)
- Tests: `npm run test` (vollständige Suite muss grün sein; aktuelle Testzahl aus dem Prüflauf)
- Für Preview-/Kalibrier-Arbeit: Skill `.claude/skills/cafe-preview/SKILL.md` lesen und befolgen

## Token-Arbeitsregeln

- `src/styles/global.css` (~4000 Zeilen) NIE komplett lesen → `grep -n` + Read mit offset/limit
- Positionen messen mit `preview_eval` + getBoundingClientRect (Diorama-relativ), NICHT per Screenshot-Iteration
- Max. 1 Beweis-Screenshot pro Verifikation
- Breite Codesuchen an den Explore-Subagent geben
- `docs/` (~5000 Zeilen) ist Referenz-Index — gezielt einzelne Dateien lesen, nie alle

## Diorama-Geometrie (nicht neu herleiten!)

**Raum A · Service:** In der aktiven Spielfassung ist Paula ausschließlich Betreiberin. Ihre frühere Gast-ID bleibt lesbar. `src/ui/cafe/compact-service.css` liegt über der v12-Geometrie. `useCoffeeVisits.ts` animiert an Tag 1–3 neu gebuchte Kaffeebestellungen. Die Tischzuordnung folgt `getServiceTableId`. An Tag 3 holt Jana beim Abräumen die erste freie schmutzige Tasse automatisch ab. Die Lookbook-Wege gelten nicht für diese Szene.

**Aktive Spielfassung:** `App.tsx` verwendet `CafePlaceholder.tsx` und `cafe-scene.css`. Tag 1–7 nutzen die abgenommene kompakte v12-Fassung; `src/styles/approved-cafe.css` erhält deren Raum- und Sitzgeometrie. Die sechs freigegebenen Figuren bleiben auf den festen Plätzen aus `src/game/data/approvedSeats.ts`. Ab Tag 4 liegt die Maschinenaktion direkt auf dem Maschinensprite. An Tag 5 erscheinen Helfer mit ihrer Arbeitsanzeige an den in `cafe-scene.css` hinterlegten Stationen. Die nachfolgenden v06-Anker in `scene.ts` und die flache `CafeScene.tsx` gehören zum Lookbook.

Das Arcana-Intro hat eine eigene 16:9-Szene. Die Abnahme steht in `docs/art/INTRO_ARCANA_REVIEW.md`. Maschine, Mühle und Uhr folgen ihrem Kaufstatus.

- **Kalibrieren = Zahl in `scene.ts` ändern.** Kein CSS-Positionsblock mehr suchen. Im Dev-Modus loggt ein Klick in die Szene die Stage-%-Koordinate (`[scene] left: …%, bottom: …%`) → direkt übernehmen.
- **CSS macht nur noch Aussehen**, nicht Ort: Sprite-Größen, Tier-Varianten, Personality-Animationen (breathe/fidget/lean), Filter/Opacity bleiben in `global.css` (Klassen `cafe-decor-*`, `placeholder-guest-normal-NN`, `cafe-table--tier-N`).

**Hintergrund:** `assets/backgrounds/placeholder-cafe-stage-base-v06-pixellab.png` — echte Pixel-Art aus Pixellab (`create_map_object`, 400×284 roh mit 400 px = API-Maximum, 2× nearest-neighbour auf 800×568; Seitenverhältnis auf die Render-Box abgestimmt → quadratische Art-Pixel; high detail). `.cafe-stage-base { display: block; image-rendering: pixelated }` — **nie auf `display:none` setzen**, das PNG ist die einzige Raumdarstellung. **v06-Messwerte (Stage-%):** Tür 11–24, Fensterglas 31,5–44,5 und 50–61 Breite, Wand/Boden-Linie ≈ 68 %, Tresen x 63,5–100 mit Deckfläche y 54–63. **Zoom-Crop:** `--cafe-zoom: 1.35` zeigt nur x 12,7–87,3 / y 14,6–89,4 — Props rechts von x ≈ 87 sind unsichtbar.

**Detail-Kompositions-Schicht (`.cafe-stage-detail`, z 3, Spots `STAGE_DETAIL_SPOTS` in scene.ts):** Der Raum-PNG ist bei 400 Art-px Breite gecappt (~2,9 Screen-px/Pixel). Fokale Wandelemente sind daher als eigene, kleiner rendernde Sprites überlagert (~1 Screen-px/Pixel, sichtbar feiner): zwei Bogenfenster (`placeholder-cafe-window-arched.png`, ein Asset links+rechts) und die Tür (`placeholder-cafe-door.png`). Sie überdecken die im PNG gemalten Fenster/Tür vollständig (`background-size: 100% 100%`, leichte Streckung erlaubt). Generiert mit `create_map_object`, view `side`, high detail. **Funktioniert nur bei flachen, frontalen Wandelementen** — der perspektivische Tresen ist KEIN Kompositions-Kandidat (Pixellab liefert nur freistehende Inseln in falscher Flucht).

- `.cafe-counter` = Rahmen für Kaffeemaschine + KASSANDRA-Kasse (deren Offsets liegen weiter in CSS-Klassen); Position via `COUNTER_FRAME` in `scene.ts`.
- Tag-1-Ranken: `DayOneVines` sitzt an der Thekenpflanze (`DECOR_SPOTS.plant2`). Die Rankenspitzen ziehen sich mit dem Anteil verbrauchter Tagesaktionen um insgesamt höchstens 1,2 CSS-Pixel vor dem Diorama-Zoom zurück. Der sichtbare Stand ergibt sich auch nach einem Laden aus den gespeicherten Tagesaktionen.
- `.cafe-storage` = Regal-Slot, aktuell `display:none` (Stage-PNG malt Regale); DOM-Knoten bleibt für Tier-Klassen/Tests, bis ein echtes Sprite kommt.
- Serve-Menü (Produktliste) liegt in der ActionPanel-Sidebar (`.serve-menu`), nicht im Diorama.
- Paula-Walk-Choreografie: Phasen-Maschine in `CafeScene.tsx` (`at-door` → `walking` → `idle` → `walking-to-counter` → `exiting-east`), Wegpunkte als `PAULA_PATH` in `scene.ts`.

## Sprite-Pipeline

- **Raum-A-Animationen (9. Dezember):** `CafeMotionSprite.tsx` und `cafe-sprite-motion.css` legen die neuen Frames auf die vorhandenen Akteure. Gehphasen folgen der gemessenen Wegstrecke; Rollen, Wege, Zeiten und Sitzplätze bleiben beim bisherigen Spiel. Paula bleibt Betreiberin; Bohn erhält die neue Animation nur in seiner ältesten Erscheinung. Quellen und Prüfstand: [gesammelte Sprite-Übernahme](docs/art/COLLECTED_SPRITE_REVIEW_20261209.md).

- Ab Tag 6 öffnet das Kassensprite KASSANDRA direkt im Diorama. Der Kamerafokus liegt in `cafe-scene.css`.

- Ablage: `assets/sprites/guests/` und `assets/sprites/props/`, Schema `placeholder-<name>[-t2|-t3].png`
- Hintergrund/Artefakt-Entfernung per PIL (bewährt): helle Pixel (`r,g,b > 200`) mit Sättigung `(max−min)/max < 0.25` → alpha 0. Bei Teilbereichen (z. B. Standscheibe unter Füßen) Maske auf Zeilenbereich begrenzen.
- Nach Generierung immer Randspalten/-zeilen auf Artefakte prüfen (`alpha > 40`-Zählung je Randspalte).
- Gäste-Sprites rendern 108 px hoch (`.cafe-pilot-asset--guest`), `image-rendering: pixelated`.
- Bohns Posen und Sitzanker sind in [Herr Bohn im Café](docs/art/BOHN_APPEARANCES.md) dokumentiert.

## Savegame-Testing

- Key: `cafe-apokalypso.save.v5`. Wenn er fehlt, liest die App einmalig `cafe-apokalypso.save.v4` ein (siehe `src/game/engine/save.ts`).
- Testzustand injizieren (preview_eval): Save lesen, Felder patchen (`day`, `dayPhase:'open'`, `decor:{clock:3,lamp:2,cups:2,plant:3,shelf:3}`, `dayManagement.customersServed`, `resources.cleanliness`), zurückschreiben, `location.reload()`. Danach im Testprofil beide Spielstandschlüssel aufräumen.
- Gast-Sichtbarkeit: Warteschlange aus `getGuestForCustomer(customersServed + guestsLost)`. Sitzplätze nur für heute tatsächlich bediente `servedGuestIds`, mit Seating, Tages-Roster und `firstDay` als Gates; kein gleichzeitiges Sitz-/Queue-Duplikat. Tag 1 Kemal und Fatou; Nele ab Tag 2. Alte Saves ohne Service-Historie: nur ohne Walkouts ist der bediente Präfix rekonstruierbar.

## Pixellab

- MCP-Server in `.mcp.json` (HTTP, api.pixellab.ai/mcp); braucht Env-Var `PIXELLAB_API_TOKEN`.
- Tools: create_character, animate_character, create_tileset, create_isometric_tile. Doku: https://api.pixellab.ai/mcp/docs
- Generierte Assets immer durch die PIL-Pipeline (oben) und ins placeholder-Namensschema überführen.
- **Base64-Inline-Parameter sind unzuverlässig** (Transkription korrumpiert ab ~800 Zeichen, auch quantisiert). Funktioniert nur mit Glück. Stattdessen: vorhandene Objekte ohne Bilddaten animieren (`animate_object` auf object_id, v3 = 1 Gen/Richtung) oder CSS-Animation nehmen.
- Paula-Objekt: `4f722dd8-810d-488c-b398-9ef6f439d38f` (8 Richtungen, 68×68, aus exaktem Referenz-Sprite). Animationen: paula-idle (Süd, 5 Frames), paula-walk (Ost + Südost, je 7 Frames).
- Sprite-Sheets bauen: `python3 tools/assemble_sprite_sheet.py out.png frame1.png …` (cleant + bottom-center). Rendern als `background-image` + `steps(N)`-Loop über `background-position` in px (Frame = 108 px), hinter `prefers-reduced-motion: no-preference`; Frame 0 = Original-Sprite als statischer Fallback. Beispiele: `cafe-paula-idle`, `cafe-paula-walk` in global.css.
- Sitzende Gäste atmen per CSS (`cafe-guest-breathe`, diskreter 1px-Bob, gestaffelte negative delays) — bewusst kein Pixellab (Kosten/Identität).
- Paula-Walk-Choreografie: Phasen-Maschine in `CafeScene.tsx`, Wegpunkte als `PAULA_PATH` in `scene.ts`.
