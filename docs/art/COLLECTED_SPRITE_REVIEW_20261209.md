# Gesammelte Sprite-Abnahme · 9. Dezember 2026

Status: Vorschau zur Nutzerabnahme vorbereitet; keine Spielintegration.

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
