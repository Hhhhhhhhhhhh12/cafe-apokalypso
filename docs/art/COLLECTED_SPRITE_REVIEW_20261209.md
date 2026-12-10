# Gesammelte Sprite-Abnahme · 9. Dezember 2026

Status: Dateiübernahme und Anpassung der Laufzeit-Anbindung an Raum A am 9. Dezember vom Nutzer freigegeben. Grafikstand `c31e080` nach ausdrücklichem „mach“ auf GitHub-main übertragen und dort bestätigt; neue visuelle Abnahme getrennt offen.

Die Ansicht `asset-inbox/reviews/2026-12-09-sprites/index.html` zeigt 15 Figuren
im abgenommenen Café. Sie enthält 13 Abnahmegegenstände: Janas Größe und zwölf
Richtungs-/Animationspaare (Nino, Nele im Dienst, Fatou, Cem, Mira, Christa,
Nele als Gast, Lukas, Bohn in seiner ältesten Fassung, Herr Grau, Meda und
Frau mit rotem Regenschirm). Paula und Kemal bleiben als abgenommene Referenzen erhalten.

## Abnahmegrenzen

Janas Figur und Gehzyklus wurden in diesem Chat am 9. Dezember mit „stark“
abgenommen. „Jana scheint zu klein zu sein“ öffnet ausschließlich den Maßstab
erneut. Vergleich: 100, 130 und 145 Pixel bei 900 Pixel Raum-Breite. Favorit:
145 Pixel; Raum und Möbel unverändert, Wege mit 26 Pixel Planungsabstand und
24 Pixel geprüftem Mindestabstand. Kein erneuter Entwurf ihrer Identität.

Der am 17. November abgenommene Off-duty-Figurensatz aus `23c1282` bleibt die
Identitätsvorlage. Der ältere Chat-Checkout auf `11964b5` enthält diesen Satz
noch nicht; beide Arbeitskopien wurden nicht zusammengeführt. Neue Posen und
Bewegungen sind Kandidaten. Nele bleibt in beiden Rollen dieselbe Person;
Bohns weitere Alter und die sechs abgenommenen Sitzposen bleiben erhalten.

Die mobile Zustimmung vom 9. Dezember erlaubt Imagegen für die benannten Figuren.
Nur fehlende Blickrichtungen und benötigte Laufgrundposen wurden ergänzt.
Prompts und Originalausgaben stehen in den Figurenordnern. Herr Graus erste
Seitenansicht ist als verworfen getrennt. Die Regenschirmfrau erhält für den
Gehzyklus eine neutrale Pose; ihre ursprüngliche Pose mit gekreuzten Beinen
bleibt als Vergleich erhalten. Neue Designs sind keine neuen Story-Freigaben.

## Pixelorama und Prüfung

48 neue native Pixelorama-v8-Projekte: je Figur Gehen und ruhiger Stand in zwei
Blickrichtungen, jeweils 24 Frames und drei Ebenen. Geschwindigkeit, Schrittlänge
und Beinansatz unterscheiden sich nach Figur; Kleid und Mantel bleiben zusammen.
Die Phase folgt der Wegstrecke, der Bewegungsanker den Füßen. Die Bildverwaltung
behält nur die aktuelle Figur, damit Durchwechseln nicht alle Sheets im Speicher hält.

`formatpruefung.json`: 1152 Frames / 3456 Ebenenbilder bytegenau gegen PNG geprüft;
Zeiten, Bildränder, feste Füße im ruhigen Stand und Bildpfade bestanden, 1,153 s.
JavaScript-Syntaxprüfung bestanden. Gezielte Browserprüfung: Figuren-/Größenwechsel,
Vorder-/Rück-/Vorlagenansicht, ruhiger Stand, Pause und gültiger JSON-Export ohne
fiktive Abnahmen. Keine JS-Fehler im geprüften Ablauf. Native Sichtprüfung in
Pixelorama offen: Fenster und Menüs lesbar, Startdialog über das Werkzeug nicht
zuverlässig bedienbar. Die Dateiprüfung ersetzt diesen fehlenden Nachweis nicht.

Alle gezielten Prüfläufe lagen unter fünf Minuten und das Paket unter insgesamt
15 Minuten. Keine vollständige Testsuite, kein Spieltest und kein Build.

## Benutzung und Fortsetzung

Ansicht per lokalem HTTP-Server öffnen. `paket-erstellen.py` erzeugt ein ZIP mit
allen nativen Quellen; `offline-erstellen.py` erzeugt eine eigenständige HTML-Datei.
Beide Ausgaben bleiben unversioniert, um die Grafikdaten nicht doppelt abzulegen.
Die aktuelle Vorschau und Downloads liegen zusätzlich als externe Chat-Artefakte vor.
Entscheidungen können pro Figur vorgemerkt und als JSON exportiert werden.
Eine neue Nutzerabnahme und der anschließende Spieleinbau sind separate Schritte.

Offen: gesammelte Nutzerabnahme, native Pixelorama-Sichtprüfung, weitere
Animations-/Integrationsarbeit nach den geltenden Freigabegrenzen.

## Übernahmefreigabe nach main · 9. Dezember 2026

Nutzerauftrag: „du kannst die hier erarbeiteten grafiken nach main übernehmen.
frag mich bei konflikten“. Übernommen werden die beiden Grafikpaket-Commits
`fe93152` und `a5b47bc` als gezielte Änderungen ohne ihre sonstigen Vorfahren.
Die schon zuvor abgenommenen Paula-/Kemal-Sheets und nativen Pixelorama-Quellen
werden zusätzlich unverändert aus `0a71649` / `11964b5` gesichert.

Konflikt: Aktueller main auf `07a0c0f` verwendet Raum A, Paula ausschließlich
als Betreiberin, feste Sitzplätze und neue Servicewege. Die alte TSX-/CSS-Anbindung
der beiden Gehzyklen stammt aus einem anderen Szenenstand. Diese alten Laufzeitänderungen
wurden zunächst zurückgehalten. Der Nutzer bestätigte anschließend hier im Chat
mit „ja“, Raum-A-Rollen, Sitzplätze und Servicewege beizubehalten und die neuen
Grafiken daran anzupassen.
Die Freigabe zur Dateiübernahme ist keine Aussage, dass die neuen Zyklen bereits
im Spiel laufen. Keine neue visuelle Abnahme, kein Build und keine Veröffentlichung
werden daraus behauptet. Die native Pixelorama-Sichtprüfung bleibt offen.

Gezielte Übernahmeprüfung auf Basis `07a0c0f`: 48 neue Pixelorama-Projekte,
1152 Frames und 3456 Ebenenbilder bestanden; vier zusätzliche Paula-/Kemal-Dateien
sind bytegleich zu ihren Original-Commits. Abschlusslauf mit vorhandenem
Python 3.13/Pillow: insgesamt 1,101 s. Standard-Python 3.15 hatte kein Pillow;
es wurde nichts installiert. JavaScript-Syntax und Diff-Prüfung bestanden.
Alle Änderungen betreffen Grafikdateien, ihre Vorlagen/Prüfwerkzeuge und diese
Dokumentation; `src`, Paketdateien und Workflows sind unverändert.
Janas hochauflösende Originalansichten und Erzeugungsprompt sind mitgesichert.

## Lokaler main und offener GitHub-Push

Die geprüfte Dateiübernahme wurde lokal konfliktfrei nach main vorgezogen
(Grafikstand `06c9d15`, Basis `07a0c0f`). Der ursprüngliche Chat-Checkout und
seine Änderungen an Paketdateien wurden nicht angefasst.

Der HTTPS-Push scheiterte an ungültiger GitHub-Anmeldung. Der anschließend
vorgesehene Push über einen vorhandenen SSH-Schlüssel wurde vor Ausführung von
der automatischen Freigabeprüfung abgelehnt: Die lokale main-Freigabe gelte
nicht automatisch für den separaten GitHub-Veröffentlichungsschritt. Kein
Umgehungsweg wurde benutzt. Der Remote-Push benötigt eine ausdrückliche Freigabe.
Die Konfliktfrage zur Raum-A-Anbindung ist durch die ausdrückliche Antwort im Chat erledigt; diese Antwort erteilt keine Push-Freigabe.


## Laufzeit-Anpassung an Raum A · 9. Dezember 2026

Auftrag: neue Grafiken an die aktuelle Spielfassung anpassen. `CafeMotionSprite`
ist eine visuelle Ebene auf den vorhandenen bewegten Figuren. Die Framephase
folgt ihrer tatsächlich gemessenen Wegstrecke; Vorder-/Rückansicht und Spiegelung
folgen der Richtung. Stillstand nutzt die ruhigen Frames, reduzierte Bewegung
eine feste Pose. Größenänderung und unsichtbarer Tab setzen die Messung zurück.
Die neuen Quellen werden über Vite-Asset-URLs eingebunden.

Aktiv: Jana, Nino und Nele im Dienst, die zehn neuen Gästepaare sowie Kemals
bereits abgenommener Sechs-Frame-Zyklus. Kemal hat weiterhin nur seine freigegebene
Blickrichtung; eine zusätzliche Rückansicht wird damit nicht behauptet. Paula
bleibt mit ihren Betreiberinnen-Grafiken an der Theke. Die neue Bohn-Animation
erscheint ausschließlich in seinem ältesten Alter; sein Alterswechsel bleibt
bestehen. Sitzgrafiken und feste Sitzanker sind unverändert. Janas größerer
Maßstab ist auf rund 145 Pixel Körperhöhe bei 900 Pixel Raumbreite eingestellt;
die Größenwahl bleibt ein Gegenstand der visuellen Abnahme.

Gezielte technische Prüfung auf `55bf339` plus diesem Runtime-Diff: 49 Tests aus
`cafe-sprite-motion`, `guest-display`, `helper-work-cues` und `bohn-appearance`
bestanden (2,327 s); Typprüfung 0,491 s und begrenztes ESLint 4,657 s bestanden.
Ein abgebrochener Sandbox-Start davor dauerte 1,123 s, ohne Testausführung.
Isolierter Browserfall mit echtem `CafePlaceholder` und speicherlosem React-Zustand:
Jana/Kemal wechselten zwischen Gehen und Stillstand, Rückansicht wurde bei
Bewegung nach hinten gewählt; Ninos Ruhezyklus war aktiv. Keine Konsolenfehler.
Der eigene Vite-Prüfdienst endete nach 240,13 s am festen Zeitlimit; die noch
nicht bediente Nele-Dienstansicht und Bedienfolge wurden dadurch nicht geprüft.
Die Messung zeigte Janas um 12 Prozent zu kleinen Maßstab durch den eingerückten Bodenbereich;
dieser wurde anschließend korrigiert und gezielt nachgemessen (Nachweis unten).
Keine vollständige Spielwoche, keine vollständige Testsuite, kein Build;
keine neue visuelle Nutzerabnahme oder native Pixelorama-Sichtprüfung.


Abschluss nach Größenkorrektur: 50 gezielte Tests bestanden (1,163 s),
Typprüfung 0,236 s, begrenztes ESLint 2,353 s. Der zusätzliche Fall belegt für
die aktive Warteschlange: ältester Bohn animiert, jüngerer Bohn mit bestehender
Standgrafik. Browser-Nachmessung: Jana-Frame 98,169 Pixel bei 554,400 Pixel
Raumbreite; aus 232 Pixel Körperhöhe je 256-Pixel-Frame ergeben sich auf
900 Pixel Raumbreite umgerechnet 144,424 Pixel. Nele im Dienst verwendet
`ruhig-vorne.png`, ohne Konsolenfehler. Dieser Prüfdienst lief 59,08 s.
Die kurze Kaffeeübergabe war zunächst zwischen zwei Beobachtungen bereits
vorbei (Wartefall daher nicht bestanden). Der gezielte Wiederholungsschritt
beobachtete die Übergabe innerhalb desselben Werkzeugaufrufs: Kemal mit
`carrying`, `walking` und Frame 1 seines freigegebenen Zyklus. Keine
Konsolenfehler; eigener Dienst nach 33,09 s beendet. Ein fehlgeschlagener
Pillow-Start davor dauerte 0,017 s. Alle eigenen Prüfdienste sind beendet,
Testseiten und die eigene temporäre Modulverknüpfung entfernt. Die Summe der
Prüfprozesse dieses Runtime-Pakets beträgt rund 345 Sekunden, kein Lauf über
fünf Minuten. Der vorhandene Grafik-Vorschaudienst bleibt unberührt.

Währenddessen kam lokal `6716ab0` mit einer unabhängigen Korrektur ausschließlich
in `tools/process_props.py` hinzu. Sie wurde per Fast-forward erhalten; der
geprüfte Runtime-Diff blieb dabei unverändert. Kein Konflikt mit Spielcode,
Grafiken oder Dokumentation. Die neue Integration bleibt lokal; der separate
GitHub-Push ist weiterhin nicht freigegeben.


## CI-Korrektur · 10. Dezember 2026

Der Nutzer beauftragte nach der CI-Statusprüfung die Behebung und erneute
CI-Bestätigung. Der Push des Grafikstands `c31e080` am 9. Dezember war bereits
ausdrücklich freigegeben und erfolgreich; die früheren offenen Push-Vermerke
oben beschreiben den damaligen Zwischenstand.

CI-Lauf [48310707982](https://github.com/Hhhhhhhhhhhh12/cafe-apokalypso/actions/runs/48310707982)
auf `c31e080`: Docs health bestanden; App CI beim Lint mit 47 Fehlern in
`review.js` abgebrochen. Ursache: Browser-Globals waren bislang nur für
TypeScript-Dateien konfiguriert, dazu zwei unkommentierte leere Catch-Blöcke.
Typprüfung, Tests und Build wurden in diesem Lauf übersprungen.

Korrektur: Browser-Globals ausschließlich für diese eigenständige Vorschau
konfigurieren und den unveränderten Speicher-Fallback kommentieren. Keine
Änderung an Spielregeln, Sprites, Animationen oder Vorschauverhalten. Lokaler
Prüfumfang: ESLint auf Konfiguration und Vorschau sowie JavaScript-Syntax;
maximal eine Minute je Lauf, im Restbudget des Grafikpakets. Die vollständige
GitHub-CI ist der anschließend beauftragte Abschlussnachweis. Neue visuelle
Abnahme und native Pixelorama-Sichtprüfung bleiben weiterhin offen und sind
von diesem technischen CI-Abschluss getrennt.

Lokaler Abschluss auf `c31e080` plus Korrektur: JavaScript-Syntax bestanden
(0,038 s), ESLint der beiden betroffenen Dateien bestanden (1,164 s), zusammen
1,203 s. Die temporäre Modulverknüpfung wurde entfernt. Keine zusätzlichen
Spieltests, Browserläufe oder lokalen Builds.
