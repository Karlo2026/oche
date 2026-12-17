import { el, linkButton, segment } from '../dom.js';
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
    el('div', { class: 'setting-label', text: 'Darstellung' }),
    segment([
      { label: 'System', value: 'system' }, { label: 'Hell', value: 'light' }, { label: 'Dunkel', value: 'dark' }
    ], settings.theme, (value) => {
      settings.theme = value;
      saveSettings(settings);
      applyTheme(value);
    }),
    el('div', { class: 'stack' },
      linkButton('Daten sichern', () => exportBackup()),
      linkButton('Daten laden', async () => { if (await importBackup()) location.reload(); })),
    el('p', { class: 'muted mono13', text: 'Version 2.0.0' }));
  await openSheet({ title: 'Einstellungen', content, buttons: [{ label: 'Schließen', value: true, style: 'primary' }] });
}
