import { t } from '../js/config.js';
/**
 * @typedef {object} RequirementCheckOptions
 * @property {boolean} [met=false]
 * @property {string} [text='']
 */

/**
 * One line of a requirement checklist (e.g. password rules) with a met/unmet icon.
 * @param {RequirementCheckOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createRequirementCheck({ met = false, text = '' } = {}) {
  const check = document.createElement('div');
  check.className = `isu-requirement-check ${met ? 'met' : 'not-met'}`;
  check.setAttribute('role', 'status');
  check.setAttribute('aria-live', 'polite');
  check.setAttribute('aria-label', met
    ? t('requirement.met', (s) => `Şart sağlandı: ${s}`, text)
    : t('requirement.unmet', (s) => `Şart sağlanmadı: ${s}`, text));

  const icon = document.createElement('div');
  icon.className = `isu-check-icon ${met ? 'met' : 'not-met'}`;
  icon.setAttribute('aria-hidden', 'true');
  check.appendChild(icon);

  const textEl = document.createElement('span');
  textEl.textContent = text;
  check.appendChild(textEl);

  return check;
}

