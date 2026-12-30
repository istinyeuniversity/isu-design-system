import { controlSize } from '../js/control-size.js';
import { message, t } from '../js/config.js';

let multiSelectId = 0;

/** UI chrome only. Option values, labels, and initial selection come from the consumer. */
const HISTORICAL_DEFAULTS = {
  placeholder: 'Seçiniz',
  summaryLabel: (count) => `${count} seçenek seçili`,
  selectAllLabel: 'Tümünü seç',
  clearLabel: 'Temizle',
  openLabel: 'Seçenekleri aç',
};

/** Defaults after applying `configure({ locale, labels })`. */
function defaults() {
  return {
    placeholder: message('multiSelect.placeholder', HISTORICAL_DEFAULTS.placeholder),
    summaryLabel: message('multiSelect.summary', HISTORICAL_DEFAULTS.summaryLabel),
    selectAllLabel: message('multiSelect.selectAll', HISTORICAL_DEFAULTS.selectAllLabel),
    clearLabel: message('multiSelect.clear', HISTORICAL_DEFAULTS.clearLabel),
    openLabel: message('multiSelect.open', HISTORICAL_DEFAULTS.openLabel),
  };
}

function parseJsonAttribute(element, name, fallback) {
  const value = element.getAttribute(name);
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return parsed == null ? fallback : parsed;
  } catch (_) {
    return fallback;
  }
}

function normaliseOptions(options) {
  return (Array.isArray(options) ? options : [])
    .filter((option) => option && option.value != null && String(option.value) !== '')
    .map((option) => ({
      value: String(option.value),
      label: option.label == null ? String(option.value) : String(option.label),
      disabled: Boolean(option.disabled),
    }));
}

function uniqueValues(values) {
  return [...new Set((Array.isArray(values) ? values : []).map(String))];
}

function resolveTarget(target) {
  if (typeof target === 'string') {
    const found = document.querySelector(target);
    if (!found) {
      throw new TypeError(`ISUMultiSelect: no element matches "${target}".`);
    }
    return found;
  }
  return target;
}

function wrapNativeSelect(select) {
  if (select.parentElement?.classList.contains('isu-multi-select')) {
    return select.parentElement;
  }
  const host = document.createElement('div');
  select.parentNode?.insertBefore(host, select);
  host.appendChild(select);
  return host;
}

function createIcon() {
  const icon = document.createElement('span');
  icon.className = 'isu-multi-select-chevron';
  icon.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.5');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'm6 8 4 4 4-4');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(path);
  icon.appendChild(svg);
  return icon;
}

/**
 * @typedef {object} MultiSelectOption
 * @property {string | number} value
 * @property {string} [label] Defaults to the value.
 * @property {boolean} [disabled]
 */

/**
 * @typedef {object} MultiSelectConfig
 * @property {import('../js/control-size.js').ControlSize} [size='md']
 * @property {MultiSelectOption[]} [options] Defaults to the native select's options or `data-options` JSON.
 * @property {Array<string | number>} [selectedValues] Initial selection.
 * @property {Array<string | number>} [defaultSelectedValues] Alias of `selectedValues`.
 * @property {string} [placeholder]
 * @property {(count: number) => string} [summaryLabel] Trigger text when several values are selected.
 * @property {string} [selectAllLabel]
 * @property {string} [clearLabel]
 * @property {boolean} [searchable=false] Adds a search box to the popover.
 * @property {boolean} [showBadges=false] Shows selected values as badges.
 * @property {boolean} [disabled]
 * @property {boolean} [error]
 * @property {string} [name] Name of the hidden inputs submitted with forms.
 * @property {HTMLSelectElement | string} [nativeSelect] Native `<select multiple>` to keep in sync.
 * @property {boolean} [filter] Filter-bar styling (same as `createFilterSelect`).
 */

/**
 * Framework-free multi-select filter with a checkbox popover.
 * Accepts a host element, a native `<select multiple>`, or a CSS selector.
 * Option values are opaque strings; this component does not interpret domain codes.
 */
export class ISUMultiSelect {
  /**
   * @param {HTMLElement | string} target Host element, native `<select multiple>` or CSS selector.
   * @param {MultiSelectConfig} [config]
   */
  constructor(target, config = {}) {
    const resolved = resolveTarget(target);
    if (!(resolved instanceof HTMLElement)) {
      throw new TypeError('ISUMultiSelect requires a host HTMLElement, select, or selector.');
    }
    this.config = config;
    this.nativeSelect = this.resolveNativeSelect(resolved, config);
    /** @type {HTMLElement} Root element; dispatches `change` with `detail.values`. */
    this.element = this.nativeSelect ? wrapNativeSelect(this.nativeSelect) : resolved;
    this.bindDocumentHandlers();
    this.initialiseState();
    this.render();
    this.bindEvents();
    this.applyInitialValue();
  }

  resolveNativeSelect(resolved, config) {
    if (config.nativeSelect instanceof HTMLSelectElement) return config.nativeSelect;
    if (typeof config.nativeSelect === 'string' && config.nativeSelect) {
      try { return document.querySelector(config.nativeSelect); } catch (_) { return null; }
    }
    if (resolved instanceof HTMLSelectElement) return resolved;
    const nested = resolved.querySelector?.('select[multiple]');
    return nested instanceof HTMLSelectElement ? nested : null;
  }

  bindDocumentHandlers() {
    this.handleDocumentPointerDown = (event) => {
      if (!this.element.contains(event.target)) this.close(false);
    };
    this.handleDocumentKeyDown = (event) => {
      if (this.isOpen && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        this.close(true);
      }
    };
  }

  initialiseState() {
    const nativeOptions = this.nativeSelect
      ? Array.from(this.nativeSelect.options).map((option) => ({
        value: option.value,
        label: option.textContent,
        disabled: option.disabled,
      }))
      : [];
    this.options = normaliseOptions(
      this.config.options || parseJsonAttribute(this.element, 'data-options', nativeOptions)
    );
    this.placeholder = this.config.placeholder
      || this.element.getAttribute('data-placeholder')
      || defaults().placeholder;
    this.summaryLabel = typeof this.config.summaryLabel === 'function'
      ? this.config.summaryLabel
      : defaults().summaryLabel;
    this.selectAllLabel = this.config.selectAllLabel || defaults().selectAllLabel;
    this.clearLabel = this.config.clearLabel || defaults().clearLabel;
    this.searchable = Boolean(this.config.searchable);
    this.showBadges = Boolean(this.config.showBadges);
    this.disabled = this.config.disabled
      ?? this.element.hasAttribute('data-disabled')
      ?? this.nativeSelect?.disabled
      ?? false;
    this.error = this.config.error ?? this.element.hasAttribute('data-error');
    this.name = this.config.name || this.element.getAttribute('data-name') || this.nativeSelect?.name || '';
    this.selectedValues = new Set();
    this.isOpen = false;
    this.syncing = false;
    this.id = this.element.id || `isu-multi-select-${++multiSelectId}`;
    this.popoverId = `${this.id}-panel`;
    this.checkboxByValue = new Map();
    this.optionRows = [];
  }

  applyInitialValue() {
    const configured = this.config.selectedValues ?? this.config.defaultSelectedValues
      ?? parseJsonAttribute(this.element, 'data-selected-values', null);
    if (configured != null) {
      this.setValue(configured, false);
      return;
    }
    if (this.nativeSelect) {
      this.syncFromNativeSelect(false);
      return;
    }
    this.selectedValues = new Set();
    this.renderValue();
  }

  render() {
    Array.from(this.element.children).forEach((child) => {
      if (child !== this.nativeSelect) child.remove();
    });
    this.element.classList.add('isu-multi-select');
    if (this.element.hasAttribute('data-isu-filter-select') || this.nativeSelect?.hasAttribute('data-isu-filter-select') || this.config.filter) {
      this.element.classList.add('isu-filter-select');
    }
    if (!this.element.id) this.element.id = this.id;
    this.prepareNativeSelect();
    this.trigger = this.createTrigger();
    this.panel = this.createPanel();
    this.statusEl = document.createElement('span');
    this.statusEl.className = 'isu-multi-select-status isu-sr-only';
    this.statusEl.setAttribute('aria-live', 'polite');
    this.badgesEl = document.createElement('div');
    this.badgesEl.className = 'isu-multi-select-badges';
    this.badgesEl.hidden = !this.showBadges;
    this.element.append(this.trigger, this.panel, this.statusEl, this.badgesEl);
    this.setDisabled(this.disabled);
    this.setError(this.error);
  }

  prepareNativeSelect() {
    if (!this.nativeSelect) return;
    this.nativeSelect.classList.add('isu-multi-select-native');
    this.nativeSelect.setAttribute('aria-hidden', 'true');
    this.nativeSelect.tabIndex = -1;
    this.nativeSelect.multiple = true;
  }

  createTrigger() {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'isu-multi-select-trigger ' + controlSize(this.config.size);
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', this.popoverId);
    trigger.setAttribute('aria-label', this.element.getAttribute('aria-label') || this.nativeSelect?.getAttribute('aria-label') || defaults().openLabel);
    this.valueLabel = document.createElement('span');
    this.valueLabel.className = 'isu-multi-select-summary isu-multi-select-value';
    trigger.append(this.valueLabel, createIcon());
    return trigger;
  }

  createPanel() {
    const panel = document.createElement('div');
    panel.id = this.popoverId;
    panel.className = 'isu-multi-select-panel';
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('aria-multiselectable', 'true');
    panel.hidden = true;
    if (this.searchable) {
      this.searchInput = document.createElement('input');
      this.searchInput.type = 'search';
      this.searchInput.className = 'isu-multi-select-search isu-input';
      this.searchInput.placeholder = t('multiSelect.searchPlaceholder', 'Ara...');
      this.searchInput.setAttribute('aria-label', t('multiSelect.searchLabel', 'Seçeneklerde ara'));
      panel.appendChild(this.searchInput);
    }
    this.selectAllRow = this.createSelectAllRow();
    panel.appendChild(this.selectAllRow);
    this.optionsEl = document.createElement('div');
    this.optionsEl.className = 'isu-multi-select-options';
    panel.appendChild(this.optionsEl);
    this.options.forEach((option) => this.renderOption(option));
    const actions = document.createElement('div');
    actions.className = 'isu-multi-select-actions';
    this.clearButton = this.createActionButton(this.clearLabel);
    actions.appendChild(this.clearButton);
    panel.appendChild(actions);
    return panel;
  }

  createSelectAllRow() {
    const row = document.createElement('label');
    row.className = 'isu-multi-select-option isu-multi-select-select-all';
    this.selectAllCheckbox = document.createElement('input');
    this.selectAllCheckbox.type = 'checkbox';
    this.selectAllCheckbox.className = 'isu-checkbox';
    this.selectAllCheckbox.setAttribute('aria-label', this.selectAllLabel);
    const label = document.createElement('span');
    label.className = 'isu-multi-select-option-label';
    label.textContent = this.selectAllLabel;
    row.append(this.selectAllCheckbox, label);
    return row;
  }

  createActionButton(label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'isu-button-ghost isu-button-sm isu-multi-select-action';
    button.textContent = label;
    return button;
  }

  renderOption(option) {
    const row = document.createElement('label');
    row.className = 'isu-multi-select-option';
    row.dataset.value = option.value;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', 'false');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'isu-checkbox';
    checkbox.value = option.value;
    checkbox.disabled = this.disabled || option.disabled;
    checkbox.setAttribute('aria-label', option.label);
    const label = document.createElement('span');
    label.className = 'isu-multi-select-option-label';
    label.textContent = option.label;
    row.append(checkbox, label);
    checkbox.addEventListener('change', () => this.setOptionValue(option.value, checkbox.checked));
    this.checkboxByValue.set(option.value, checkbox);
    this.optionRows.push({ option, row, checkbox });
    this.optionsEl.appendChild(row);
  }

  bindEvents() {
    this.trigger.addEventListener('click', () => this.toggle());
    this.trigger.addEventListener('keydown', (event) => this.handleTriggerKeyDown(event));
    this.selectAllCheckbox.addEventListener('change', () => {
      if (this.selectAllCheckbox.checked) this.selectAll();
      else this.clear();
    });
    this.clearButton.addEventListener('click', () => this.clear());
    this.searchInput?.addEventListener('input', () => this.filterOptions(this.searchInput.value));
    this.panel.addEventListener('keydown', (event) => this.handlePanelKeyDown(event));
    this.nativeSelect?.addEventListener('change', () => this.syncFromNativeSelect(true));
  }

  handleTriggerKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.open();
    }
  }

  handlePanelKeyDown(event) {
    const checkboxes = this.getFocusableCheckboxes();
    const index = checkboxes.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      checkboxes[Math.min(index + 1, checkboxes.length - 1)]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      checkboxes[Math.max(index - 1, 0)]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      checkboxes[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      checkboxes[checkboxes.length - 1]?.focus();
    }
  }

  getFocusableCheckboxes() {
    return [this.selectAllCheckbox, ...this.optionRows.map(({ checkbox }) => checkbox)]
      .filter((checkbox) => checkbox && !checkbox.disabled && !checkbox.closest('[hidden]'));
  }

  filterOptions(query) {
    const needle = String(query).toLocaleLowerCase();
    this.optionRows.forEach(({ option, row }) => {
      row.hidden = Boolean(needle) && !option.label.toLocaleLowerCase().includes(needle);
    });
  }

  setOptionValue(value, selected, emit = true) {
    const option = this.options.find((item) => item.value === String(value));
    if (!option || option.disabled || this.disabled) return;
    if (selected) this.selectedValues.add(option.value);
    else this.selectedValues.delete(option.value);
    this.renderValue();
    this.syncNativeSelect(emit);
    this.renderHiddenInputs();
    if (emit) this.emitChange();
  }

  renderValue() {
    const values = this.getValue();
    if (!values.length) this.valueLabel.textContent = this.placeholder;
    else if (values.length === 1) {
      this.valueLabel.textContent = this.options.find((option) => option.value === values[0])?.label || values[0];
    } else {
      this.valueLabel.textContent = this.summaryLabel(values.length);
    }
    this.checkboxByValue.forEach((checkbox, value) => {
      checkbox.checked = this.selectedValues.has(value);
      checkbox.closest('[role="option"]')?.setAttribute('aria-selected', String(checkbox.checked));
    });
    const enabled = this.options.filter((option) => !option.disabled);
    const selectedEnabled = enabled.filter((option) => this.selectedValues.has(option.value));
    this.selectAllCheckbox.checked = enabled.length > 0 && selectedEnabled.length === enabled.length;
    this.selectAllCheckbox.indeterminate = selectedEnabled.length > 0 && selectedEnabled.length < enabled.length;
    this.clearButton.disabled = this.disabled || !values.length;
    this.statusEl.textContent = values.length
      ? this.summaryLabel(values.length)
      : this.placeholder;
    this.renderBadges(values);
  }

  renderBadges(values) {
    this.badgesEl.replaceChildren();
    if (!this.showBadges || !values.length) {
      this.badgesEl.hidden = true;
      return;
    }
    this.badgesEl.hidden = false;
    values.forEach((value) => {
      const badge = document.createElement('span');
      badge.className = 'isu-badge isu-badge-secondary isu-multi-select-badge';
      badge.textContent = this.options.find((option) => option.value === value)?.label || value;
      this.badgesEl.appendChild(badge);
    });
  }

  renderHiddenInputs() {
    this.element.querySelectorAll(':scope > input[type="hidden"][data-isu-multi-select-value]').forEach((input) => input.remove());
    if (!this.name || this.nativeSelect) return;
    this.getValue().forEach((value) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = this.name;
      input.value = value;
      input.dataset.isuMultiSelectValue = 'true';
      this.element.appendChild(input);
    });
  }

  syncNativeSelect(emitNative = true) {
    if (!this.nativeSelect || this.syncing) return;
    this.syncing = true;
    const next = new Set(this.getValue());
    Array.from(this.nativeSelect.options).forEach((option) => {
      option.selected = next.has(option.value);
    });
    if (emitNative) this.nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
    this.syncing = false;
  }

  syncFromNativeSelect(emit) {
    if (!this.nativeSelect || this.syncing) return;
    this.selectedValues = new Set(Array.from(this.nativeSelect.selectedOptions).map((option) => option.value));
    this.renderValue();
    this.renderHiddenInputs();
    if (emit) this.emitChange();
  }

  emitChange() {
    this.element.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      detail: { values: this.getValue() },
    }));
  }

  /** @param {boolean} disabled */
  setDisabled(disabled) {
    this.disabled = Boolean(disabled);
    this.element.classList.toggle('is-disabled', this.disabled);
    this.trigger.disabled = this.disabled;
    this.selectAllCheckbox.disabled = this.disabled;
    this.clearButton.disabled = this.disabled || !this.getValue().length;
    this.checkboxByValue.forEach((checkbox, value) => {
      const option = this.options.find((item) => item.value === value);
      checkbox.disabled = this.disabled || Boolean(option?.disabled);
    });
    if (this.disabled) this.close(false);
  }

  /** @param {boolean} error Shows the error style. */
  setError(error) {
    this.error = Boolean(error);
    this.element.classList.toggle('is-error', this.error);
    this.element.classList.toggle('isu-multi-select-error', this.error);
  }

  /** Opens the popover and moves focus into it. */
  open() {
    if (this.disabled || this.isOpen) return;
    this.isOpen = true;
    this.panel.hidden = false;
    this.element.classList.add('is-open');
    this.trigger.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', this.handleDocumentPointerDown);
    document.addEventListener('keydown', this.handleDocumentKeyDown, true);
    const selected = this.optionRows.find(({ option }) => this.selectedValues.has(option.value));
    const firstEnabled = this.optionRows.find(({ option }) => !option.disabled);
    const focusTarget = this.searchInput || selected?.checkbox || firstEnabled?.checkbox || this.selectAllCheckbox;
    focusTarget?.focus();
  }

  /**
   * Closes the popover.
   * @param {boolean} [returnFocus=false] Move focus back to the trigger.
   */
  close(returnFocus = false) {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.panel.hidden = true;
    this.element.classList.remove('is-open');
    this.trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', this.handleDocumentPointerDown);
    document.removeEventListener('keydown', this.handleDocumentKeyDown, true);
    if (returnFocus) this.trigger.focus();
  }

  /** Opens or closes the popover. */
  toggle() {
    if (this.isOpen) this.close(false);
    else this.open();
  }

  /**
   * Selected values (as strings), in option order.
   * @returns {string[]}
   */
  getValue() {
    return this.options
      .filter((option) => this.selectedValues.has(option.value))
      .map((option) => option.value);
  }

  /**
   * Replaces the selection. Unknown and disabled values are ignored.
   * @param {Array<string | number>} values
   * @param {boolean} [emit=true] Dispatch the `change` event.
   * @returns {this}
   */
  setValue(values, emit = true) {
    const allowed = new Set(uniqueValues(values));
    this.selectedValues = new Set(
      this.options.filter((option) => allowed.has(option.value) && !option.disabled).map((option) => option.value)
    );
    this.renderValue();
    this.syncNativeSelect(emit);
    this.renderHiddenInputs();
    if (emit) this.emitChange();
    return this;
  }

  /** @returns {this} */
  clear() {
    return this.setValue([]);
  }

  /** Selects every enabled option. @returns {this} */
  selectAll() {
    return this.setValue(this.options.filter((option) => !option.disabled).map((option) => option.value));
  }

  /**
   * Re-reads options and selection from the native select after it changed.
   * @returns {this}
   */
  refreshFromNative() {
    if (!this.nativeSelect) return this;
    this.options = normaliseOptions(Array.from(this.nativeSelect.options).map((option) => ({
      value: option.value,
      label: option.textContent,
      disabled: option.disabled,
    })));
    this.checkboxByValue.clear();
    this.optionRows = [];
    this.optionsEl.replaceChildren();
    this.options.forEach((option) => this.renderOption(option));
    this.syncFromNativeSelect(false);
    this.setDisabled(this.disabled);
    return this;
  }

  /** Closes the popover and removes document listeners. */
  destroy() {
    this.close(false);
    document.removeEventListener('pointerdown', this.handleDocumentPointerDown);
    document.removeEventListener('keydown', this.handleDocumentKeyDown, true);
  }
}

/**
 * Enhances a host element, a native `<select multiple>` or a CSS selector into a
 * multi-select with a checkbox popover. Listen for the `change` event
 * (`event.detail.values`) on `instance.element`.
 * @param {HTMLElement | string} element
 * @param {MultiSelectConfig} [options]
 * @returns {ISUMultiSelect}
 */
export function createMultiSelect(element, options) {
  return new ISUMultiSelect(element, options);
}

export class ISUFilterSelect extends ISUMultiSelect {}

/**
 * Filter-style multi-select (compact trigger for filter bars). Same API as `createMultiSelect`.
 * @param {HTMLElement | string} element
 * @param {MultiSelectConfig} [options]
 * @returns {ISUFilterSelect}
 */
export function createFilterSelect(element, options) {
  return new ISUFilterSelect(element, options);
}
