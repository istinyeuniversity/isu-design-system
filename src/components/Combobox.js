import { createInput } from './Input.js';
import { t } from '../js/config.js';
import { wireCombobox } from '../js/behaviors/combobox.js';

let uid = 0;

/**
 * @typedef {{value: string, label: string, disabled?: boolean}} ComboboxOption
 * @typedef {object} ComboboxOptions
 * @property {import('../js/control-size.js').ControlSize} [size='md']
 * @property {HTMLSelectElement} [select] Enhance an existing single select in place.
 * @property {ComboboxOption[]} [options] Local choices or the initial remote selection.
 * @property {string} [value]
 * @property {string} [name]
 * @property {string} [id] Visible input id.
 * @property {string} [ariaLabel]
 * @property {string} [placeholder]
 * @property {boolean} [disabled]
 * @property {boolean} [required]
 * @property {(query: string, signal: AbortSignal) => Promise<ComboboxOption[]>} [loadOptions]
 * @property {number} [debounce=250] Remote search delay in milliseconds.
 * @property {(value: string) => void} [onChange]
 * @typedef {HTMLDivElement & {input: HTMLInputElement, select: HTMLSelectElement}} ComboboxInstance
 */

/**
 * Searchable single choice. Only the original select submits a value.
 * @param {ComboboxOptions} [config]
 * @returns {ComboboxInstance}
 */
export function createCombobox(config = {}) {
  const { select = document.createElement('select'), options = [], value = '' } = config;
  if (select.multiple) throw new TypeError('Combobox requires a single select');
  if (select.parentElement?.classList.contains('isu-combobox')) {
    return /** @type {ComboboxInstance} */ (select.parentElement);
  }
  const labels = Array.from(select.labels);
  if (!config.select) {
    select.name = config.name || '';
    select.disabled = Boolean(config.disabled);
    select.required = Boolean(config.required);
    for (const item of options) {
      const option = new Option(item.label, item.value, item.value === value, item.value === value);
      option.disabled = Boolean(item.disabled);
      select.add(option);
    }
  }
  const initial = config.select ? select.value : value;
  if (!Array.from(select.options).some(option => option.value === '')) {
    // A required select treats only its first option as the empty placeholder.
    // Preserve the implicit first choice when resetting existing markup.
    if (config.select && !select.querySelector('option[selected]') && select.options.length) {
      select.options[0].defaultSelected = true;
    }
    const blank = !select.querySelector('option[selected]');
    select.prepend(new Option('', '', blank, blank));
  }
  select.value = initial;

  const id = 'isu-combobox-' + ++uid;
  const input = createInput({
    size: config.size,
    placeholder: config.placeholder || t('common.search', 'Ara'),
    disabled: select.disabled,
    required: select.required,
  });
  input.id = config.id || id;
  input.autocomplete = 'off';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', id + '-list');
  for (const attr of ['aria-labelledby', 'aria-describedby', 'aria-invalid', 'form']) {
    if (select.hasAttribute(attr)) input.setAttribute(attr, select.getAttribute(attr));
  }
  for (const label of labels) label.htmlFor = input.id;
  const label = config.ariaLabel || select.getAttribute('aria-label');
  if (label || !labels.length) input.setAttribute('aria-label', label || input.placeholder);

  const root = document.createElement('div');
  root.className = 'isu-combobox isu-multi-select';
  const panel = document.createElement('div');
  panel.className = 'isu-multi-select-panel';
  panel.hidden = true;
  const list = document.createElement('div');
  list.className = 'isu-multi-select-options';
  list.id = id + '-list';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', label || labels[0]?.textContent || input.placeholder);
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  status.className = 'isu-menu-item';
  panel.append(list, status);
  select.before(root);
  select.hidden = true;
  root.append(select, input, panel);
  wireCombobox({ select, input, panel, list, status }, config);
  return Object.assign(root, { input, select });
}
