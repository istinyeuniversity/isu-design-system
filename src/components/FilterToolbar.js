import { createButton } from './Button.js';
import { createInput, createSelect } from './Input.js';
import { createChip } from './Chip.js';
import { t } from '../js/config.js';

let sequence = 0;

/**
 * @typedef {Record<string, string | string[]>} FilterValues
 * @typedef {object} FilterField
 * @property {string} key
 * @property {string} label
 * @property {'text'|'search'|'select'|'date'|'number'} [type]
 * @property {boolean} [advanced]
 * @property {import('./Input.js').SelectOption[]} [options]
 * @property {HTMLInputElement|HTMLSelectElement} [control] Existing control, moved without cloning.
 * @property {(value: string|string[]) => string} [formatValue] Display only.
 * @property {string} [placeholder]
 * @typedef {object} FilterToolbarOptions
 * @property {boolean|{key?: string, placeholder?: string}} [search]
 * @property {FilterField[]} [filters]
 * @property {Element[]} [actions]
 * @property {FilterValues} [values]
 * @property {(values: FilterValues) => boolean|void} [beforeClose] Return false to keep the advanced panel open.
 * @property {(values: FilterValues) => void} [onChange]
 */

/**
 * @typedef {{notify?: boolean}} FilterUpdateOptions
 * @typedef {object} FilterToolbarInstance
 * @property {() => FilterValues} getValues
 * @property {(values: FilterValues, options?: FilterUpdateOptions) => void} setValues
 * @property {(options?: FilterUpdateOptions) => void} clear
 */

/**
 * @param {FilterToolbarOptions} [options]
 * @returns {HTMLDivElement & FilterToolbarInstance}
 */
export function createFilterToolbar({
  search = true, filters = [], actions = [], values, onChange, beforeClose,
} = {}) {
  const root = document.createElement('div');
  root.className = 'isu-filter-toolbar';
  const bar = document.createElement('div');
  bar.className = 'isu-filter-toolbar-bar';
  const advanced = document.createElement('div');
  advanced.className = 'isu-filter-toolbar-advanced';
  advanced.id = 'isu-filter-toolbar-' + ++sequence;
  advanced.hidden = true;
  const tags = document.createElement('div');
  tags.className = 'isu-filter-toolbar-tags';
  const fields = new Map();
  const fieldsToRender = [...filters];
  if (search) fieldsToRender.unshift({
    key: search.key || 'query', type: 'search', label: t('common.search', 'Ara'),
    placeholder: search.placeholder || t('searchbar.placeholder', 'Ara…'),
  });

  function read(control) {
    if (control instanceof HTMLSelectElement && control.multiple) {
      return Array.from(control.selectedOptions, option => option.value);
    }
    if (control.type === 'checkbox') return control.checked ? control.value : '';
    return control.value;
  }
  function write(control, value) {
    if (control instanceof HTMLSelectElement && control.multiple) {
      for (const option of control.options) option.selected = Array.isArray(value) && value.includes(option.value);
    } else if (control.type === 'checkbox') control.checked = value === control.value;
    else control.value = value ?? '';
  }
  function getValues() {
    return Object.fromEntries(Array.from(fields, ([key, field]) => [key, read(field.control)]));
  }

  for (const field of fieldsToRender) {
    const control = field.control || (field.type === 'select'
      ? createSelect({ options: [{ label: field.placeholder || '—', value: '' }, ...(field.options || [])] })
      : createInput({ type: field.type || 'text', placeholder: field.placeholder }));
    if (!control.name) control.name = field.key;
    const label = document.createElement('label');
    const text = document.createElement('span');
    text.className = 'isu-form-label';
    text.textContent = field.label;
    label.append(text, control);
    (field.advanced ? advanced : bar).append(label);
    fields.set(field.key, { control, label: field.label, formatValue: field.formatValue });
  }
  const toggle = createButton({ variant: 'outline', onClick() {
    if (!advanced.hidden && beforeClose?.(getValues()) === false) return;
    advanced.hidden = !advanced.hidden;
    toggle.setAttribute('aria-expanded', String(!advanced.hidden));
  } });
  toggle.setAttribute('aria-controls', advanced.id);
  toggle.setAttribute('aria-expanded', 'false');
  if (advanced.childElementCount) bar.append(toggle);

  bar.append(...actions);
  root.append(bar, advanced, tags);

  function returnFocus() {
    const field = bar.querySelector('input:enabled, select:enabled:not([hidden]), button:enabled:not([hidden])');
    field?.focus();
  }
  function update(notify = true) {
    const current = getValues();
    tags.replaceChildren();
    for (const [key, { control, label, formatValue }] of fields) {
      const value = current[key];
      if (!value.length) continue;
      const display = formatValue ? formatValue(value) : control instanceof HTMLSelectElement
        ? Array.from(control.selectedOptions, option => option.label).join(', ') : value;
      tags.append(createChip({
        label: !formatValue && control.type === 'checkbox' ? label : label + ' · ' + display, removable: true, onRemove() {
          write(control, '');
          update();
          returnFocus();
        },
      }));
    }
    const count = tags.childElementCount;
    toggle.textContent = t('filters.label', 'Filtreler') + (count ? ' (' + count + ')' : '');
    if (count) tags.append(createButton({
      variant: 'ghost', size: 'xs', label: t('filters.clear', 'Tümünü temizle'),
      onClick() { setValues({}); returnFocus(); },
    }));
    if (notify) onChange?.(current);
  }
  function setValues(next, options) {
    for (const [key, { control }] of fields) write(control, Object.hasOwn(next, key) ? next[key] : '');
    update(options?.notify !== false);
  }
  for (const [key, { control }] of fields) {
    if (values && Object.hasOwn(values, key)) write(control, values[key]);
    const change = () => update();
    control.addEventListener(control instanceof HTMLSelectElement || control.type === 'checkbox' ? 'change' : 'input', change);
  }
  update(false);
  return Object.assign(root, { getValues, setValues, clear: options => setValues({}, options) });
}
