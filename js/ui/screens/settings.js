import { el, segment } from '../dom.js';
import { openSheet } from '../sheet.js';
import { applyTheme, saveSettings } from '../../data/settings.js';
import { exportBackup, importBackup } from '../../data/backup.js';

/**
 * Öffnet das Einstellungs-Blatt.
 * @param {object} settings Einstellungen (Darstellung wird hier geändert und gespeichert).
 * @returns {Promise<void>} Erfüllt, wenn das Blatt geschlossen wird.
 */
export async function openSettings(settings) {
  const content = el('div', {},
    el('h2', { text: 'Darstellung' }),
    segment([
      { label: 'System', value: 'system' }, { label: 'Hell', value: 'light' }, { label: 'Dunkel', value: 'dark' }
    ], settings.theme, (value) => {
      settings.theme = value;
      saveSettings(settings);
      applyTheme(value);
    }),
    el('div', { class: 'stack' },
      el('button', { type: 'button', class: 'btn', text: 'Daten sichern', on: { click: () => exportBackup() } }),
      el('button', { type: 'button', class: 'btn', text: 'Daten laden', on: { click: async () => { if (await importBackup()) location.reload(); } } })),
    el('p', { class: 'muted', text: 'Version 1.0.0' }));
  await openSheet({ title: 'Einstellungen', content, buttons: [{ label: 'Schließen', value: true, style: 'primary' }] });
}
