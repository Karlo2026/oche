import { doneMark, el, secondButton, segment } from '../dom.js';
import { openSheet } from '../sheet.js';
import { COLOR_SCHEMES, applyAppearance, saveSettings, schemeColors } from '../../data/settings.js';
import { exportBackup, importBackup } from '../../data/backup.js';

/**
 * Öffnet das Einstellungs-Blatt.
 * @param {object} settings Einstellungen (Darstellung und Farbschema werden hier geändert und gespeichert).
 * @returns {Promise<void>} Erfüllt, wenn das Blatt geschlossen wird.
 */
export async function openSettings(settings) {
  const schemeList = el('div', { class: 'scheme-list' });

  /** Zeichnet die fünf Zeilen der Farbschemata neu (Farben in der gerade gültigen Darstellung). */
  function drawSchemes() {
    schemeList.replaceChildren(...COLOR_SCHEMES.map((scheme) => {
      const active = scheme.value === settings.colorScheme;
      return el('button', {
        type: 'button', class: `scheme-row${active ? ' active' : ''}`, 'aria-pressed': active ? 'true' : 'false',
        on: { click: () => { settings.colorScheme = scheme.value; saveSettings(settings); applyAppearance(settings); drawSchemes(); } }
      },
      el('span', { class: 'swatches' }, ...schemeColors(scheme.value).map((color) => {
        const dot = el('i');
        dot.style.background = color;
        return dot;
      })),
      el('span', { class: 'name', text: scheme.label }),
      active ? doneMark() : null);
    }));
  }
  drawSchemes();

  const content = el('div', { class: 'screen' },
    el('div', { class: 'setting-label', text: 'Darstellung' }),
    segment([
      { label: 'System', value: 'system' }, { label: 'Hell', value: 'light' }, { label: 'Dunkel', value: 'dark' }
    ], settings.theme, (value) => {
      settings.theme = value;
      saveSettings(settings);
      applyAppearance(settings);
      drawSchemes();
    }),
    el('div', { class: 'setting-label', text: 'Farbe' }),
    schemeList,
    el('div', { class: 'btn-row' },
      secondButton('Daten sichern', () => exportBackup(), { small: true }),
      secondButton('Daten laden', async () => { if (await importBackup()) location.reload(); }, { small: true })),
    el('p', { class: 'muted', text: 'Version 2.0.0' }));
  content.lastChild.style.fontSize = '13px';
  await openSheet({ title: 'Einstellungen', content, buttons: [{ label: 'Schließen', value: true, style: 'primary' }] });
}
