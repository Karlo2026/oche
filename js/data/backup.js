import { dayKey } from '../logic/dates.js';
import { getAllSessions, getAllVisits, replaceAll } from './db.js';
import { openSheet } from '../ui/sheet.js';

/**
 * Prüft, ob Daten eine gültige Sicherung sind.
 * @param {*} data Gelesener JSON-Inhalt.
 * @returns {boolean} true bei Version 1 mit Arrays `sessions` und `visits`.
 */
function isValidBackup(data) {
  return Boolean(data) && data.version === 1 && Array.isArray(data.sessions) && Array.isArray(data.visits);
}

/**
 * Lädt alle Trainingsdaten als Datei `oche-backup-YYYY-MM-DD.json` herunter.
 * @returns {Promise<void>}
 */
export async function exportBackup() {
  const now = new Date();
  const data = { version: 1, exportedAt: now.toISOString(), sessions: await getAllSessions(), visits: await getAllVisits() };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `oche-backup-${dayKey(now)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/**
 * Lässt eine Sicherung auswählen, prüft sie und ersetzt nach Bestätigung alle Daten.
 * @returns {Promise<boolean>} true, wenn Daten ersetzt wurden.
 */
export function importBackup() {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) {
        resolve(false);
        return;
      }
      let data = null;
      try {
        data = JSON.parse(await file.text());
      } catch {
        data = null;
      }
      if (!isValidBackup(data)) {
        await openSheet({
          title: 'Datei ungültig',
          text: 'Das ist keine Sicherung dieser App.',
          buttons: [{ label: 'OK', value: true, style: 'primary' }]
        });
        resolve(false);
        return;
      }
      const answer = await openSheet({
        title: 'Daten ersetzen?',
        text: 'Alle vorhandenen Trainingsdaten werden durch die Sicherung ersetzt.',
        buttons: [
          { label: 'Abbrechen', value: false, style: 'secondary' },
          { label: 'Ersetzen', value: true, style: 'danger' }
        ]
      });
      if (answer) await replaceAll({ sessions: data.sessions, visits: data.visits });
      resolve(answer);
    });
    input.click();
  });
}
