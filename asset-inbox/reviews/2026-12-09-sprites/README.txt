Gesammelte Grafikabnahme · 2026-12-09

index.html über einen lokalen statischen HTTP-Server öffnen. Kein App-Build nötig.
15 Figuren im freigegebenen Café; 12 neue Richtungs-/Animationspaare und Janas Maßstab zur Abnahme.
48 neue native Pixelorama-v8-Dateien: Gehen und ruhiger Stand, jeweils vorne und hinten,
24 Frames und 3 Ebenen je Datei. Janas 2 vorhandene Zyklen bleiben zusätzlich erhalten.
Alle Bildquellen, Prompts und Abnahmegrenzen stehen in daten.json und den Figurenordnern.

Regeneration: python3 pixelorama-animation.py (Pillow und NumPy erforderlich).
Gezielte Dateiprüfung: python3 pruefen.py (unter fünf Minuten vorgesehen).
Optionales Downloadarchiv: python3 paket-erstellen.py. Das ZIP wird nicht doppelt in Git gespeichert;
der Downloadlink erscheint, wenn das Archiv vorhanden ist.
Abnahme-Entscheidungen bleiben lokal unter cafe-art-review-20261209 und können als JSON exportiert werden.
Kein Zugriff auf Spielstände und keine automatische Integration. Native Pixelorama-Sichtprüfung offen.
