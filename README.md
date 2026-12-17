# Oche

Dart-Trainings-App für das echte Board (PWA). Eingabe per Hand, läuft offline, speichert nur auf dem Gerät.

Adresse: https://karlo2026.github.io/oche/

## Bots

X01 hat 12 Bot-Stufen und einen dynamischen Bot. Der Bot streut normalverteilt um sein Ziel. Die Stärke des dynamischen Bots wird vor jedem Spiel für eine Gewinnchance von 50 % berechnet. Siehe `docs/auftrag-3.md`.

## Befehle

- `npm test` – führt die Tests der reinen Logik aus (Node 20 oder neuer).
- `npm run icons` – erzeugt die Icons in `icons/` neu.

## Weiteres

- Die Aufträge stehen in `docs/auftrag.md` (Stufe 1) und `docs/auftrag-2.md` (Stufe 2: Design „Scheibe“ mit fünf Farbschemata, Statistik-Verlauf, Level-Pfad, X01, Cricket, Bob's 27, Missionen).
- Versionsregel: Bei jeder Änderung Versionsnummer in `package.json`, `CACHE_NAME` in `sw.js` und den Text „Version …“ in den Einstellungen gemeinsam erhöhen; neue Dateien in `APP_SHELL` aufnehmen.
