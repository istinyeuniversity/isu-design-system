let multiSelectId = 0;

const DEFAULTS = {
  placeholder: 'Tüm Seçenekler',
  summaryLabel: (count) => `${count} seçenek seçili`,
  selectAllLabel: 'Tümünü seç',
  clearLabel: 'Temizle',
  noOptionsLabel: 'Seçenek bulunamadı',
  openLabel: 'Seçenekleri aç',
};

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
    .filter((option) => option && option.value != null)
    .map((option) => ({
      value: String(option.value),
      label: option.label == null ? String(option.value) : String(option.label),
      disabled: Boolean(option.disabled),
    }));
}

function uniqueValues(values) {
  return [...new Set((Array.isArray(values) ? values : []).map(String))];
}

function createIcon() {
  const icon = document.createElement('span');
  icon.className = 'isu-multi-select-chevron';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m6 8 4 4 4-4" stroke-linecap="round" stroke-linejoin="round" /></svg>';
  return icon;
}

/**
 * Framework-free multi-select filter with a checkbox popover.
 * @param {HTMLElement} element
 * @param {Object} [config]
 */
export class ISUMultiSelect {
  constructor(element, config = {}) {
    if (!(element instanceof HTMLElement)) {
      throw new TypeError('ISUMultiSelect requires a host HTMLElement.');
    }

    this.element = element;
    this.nativeSelect = this.resolveNativeSelect(config.nativeSelect || element.getAttribute('data-native-select'));
    const nativeOptions = this.nativeSelect
      ? Array.from(this.nativeSelect.options).map((option) => ({ value: option.value, label: option.textContent, disabled: option.disabled }))
      : [];
    this.options = normaliseOptions(config.options || parseJsonAttribute(element, 'data-options', nativeOptions));
    this.selectedValues = new Set(uniqueValues(config.selectedValues || parseJsonAttribute(element, 'data-selected-values', [])));
    this.placeholder = config.placeholder || element.getAttribute('data-placeholder') || DEFAULTS.placeholder;
    this.summaryLabel = typeof config.summaryLabel === 'function' ? config.summaryLabel : DEFAULTS.summaryLabel;
    this.searchable = Boolean(config.searchable);
    this.disabled = config.disabled ?? element.hasAttribute('data-disabled');
    this.error = config.error ?? element.hasAttribute('data-error');
    this.name = config.name || element.getAttribute('data-name') || '';
    this.isOpen = false;
    this.id = element.id || `isu-multi-select-${++multiSelectId}`;
    this.popoverId = `${this.id}-panel`;
    this.checkboxByValue = new Map();

    this.element.classList.add('isu-multi-select');
    if (element.hasAttribute('data-isu-filter-select')) this.element.classList.add('isu-filter-select');
    this.element.id = this.id;
    this.render();
    this.bindEvents();
    this.syncFromNativeSelect(false);
    this.renderValue();
  }

  resolveNativeSelect(source) {
    if (source instanceof HTMLSelectElement) return source;
    if (typeof source === 'string' && source) {
      try { return document.querySelector(source); } catch (_) { return null; }
    }
    return null;
  }

  render() {
    this.element.replaceChildren();
    this.trigger = document.createElement('button');
    this.trigger.type = 'button';
    this.trigger.className = 'isu-multi-select-trigger isu-button-secondary';
    this.trigger.setAttribute('aria-haspopup', 'listbox');
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.setAttribute('aria-controls', this.popoverId);
    this.trigger.setAttribute('aria-label', this.element.getAttribute('aria-label') || DEFAULTS.openLabel);
    this.trigger.disabled = this.disabled;

    this.valueLabel = document.createElement('span');
    this.valueLabel.className = 'isu-multi-select-value';
    this.trigger.appendChild(this.valueLabel);
    this.trigger.appendChild(createIcon());

    this.panel = document.createElement('div');
    this.panel.id = this.popoverId;
    this.panel.className = 'isu-multi-select-panel';
    this.panel.setAttribute('role', 'listbox');
    this.panel.setAttribute('aria-multiselectable', 'true');
    this.panel.hidden = true;

    if (this.searchable) {
      this.searchInput = document.createElement('input');
      this.searchInput.type = 'search';
      this.searchInput.className = 'isu-multi-select-search isu-input';
      this.searchInput.placeholder = 'Ara...';
      this.searchInput.setAttribute('aria-label', 'Seçeneklerde ara');
      this.panel.appendChild(this.searchInput);
    }

    this.optionsEl = document.createElement('div');
    this.optionsEl.className = 'isu-multi-select-options';
    this.panel.appendChild(this.optionsEl);
    this.optionRows = [];
    this.options.forEach((option) => this.renderOption(option));

    const actions = document.createElement('div');
    actions.className = 'isu-multi-select-actions';
    this.selectAllButton = this.createActionButton(DEFAULTS.selectAllLabel);
    this.clearButton = this.createActionButton(DEFAULTS.clearLabel);
    actions.append(this.selectAllButton, this.clearButton);
    this.panel.appendChild(actions);

    this.element.append(this.trigger, this.panel);
    this.renderHiddenInputs();
    this.element.classList.toggle('isu-multi-select-error', this.error);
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
    row.setAttribute('aria-selected', String(this.selectedValues.has(option.value)));

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'isu-checkbox';
    checkbox.value = option.value;
    checkbox.checked = this.selectedValues.has(option.value);
    checkbox.disabled = this.disabled || option.disabled;
    checkbox.setAttribute('aria-label', option.label);
    row.append(checkbox);

    const label = document.createElement('span');
    label.className = 'isu-multi-select-option-label';
    label.textContent = option.label;
    row.append(label);

    checkbox.addEventListener('change', () => {
      this.setOptionValue(option.value, checkbox.checked);
    });
    this.checkboxByValue.set(option.value, checkbox);
    this.optionRows.push({ option, row });
    this.optionsEl.appendChild(row);
  }

  bindEvents() {
    this.trigger.addEventListener('click', () => this.toggle());
    this.selectAllButton.addEventListener('click', () => this.selectAll());
    this.clearButton.addEventListener('click', () => this.clear());
    this.searchInput?.addEventListener('input', () => this.filterOptions(this.searchInput.value));
    this.panel.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close(true);
      }
    });
    document.addEventListener('click', (event) => {
      if (this.isOpen && !this.element.contains(event.target)) this.close(false);
    });
    this.nativeSelect?.addEventListener('change', () => this.syncFromNativeSelect(true));
  }

  filterOptions(query) {
    const needle = String(query).toLocaleLowerCase();
    this.optionRows.forEach(({ option, row }) => {
      row.hidden = needle && !option.label.toLocaleLowerCase().includes(needle);
    });
  }

  setOptionValue(value, selected, emit = true) {
    const option = this.options.find((item) => item.value === String(value));
    if (!option || option.disabled) return;
    if (selected) this.selectedValues.add(option.value);
    else this.selectedValues.delete(option.value);
    this.renderValue();
    this.syncNativeSelect();
    this.renderHiddenInputs();
    if (emit) this.emitChange();
  }

  renderValue() {
    const values = this.getValue();
    if (!values.length) this.valueLabel.textContent = this.placeholder;
    else if (values.length === 1) this.valueLabel.textContent = this.options.find((option) => option.value === values[0])?.label || values[0];
    else this.valueLabel.textContent = this.summaryLabel(values.length);
    this.checkboxByValue.forEach((checkbox, value) => {
      checkbox.checked = this.selectedValues.has(value);
      checkbox.closest('[role="option"]')?.setAttribute('aria-selected', String(checkbox.checked));
    });
    this.clearButton.disabled = !values.length;
    this.selectAllButton.disabled = !this.options.some((option) => !option.disabled && !this.selectedValues.has(option.value));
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

  syncNativeSelect(emit = false) {
    if (!this.nativeSelect) return;
    const next = new Set(this.getValue());
    Array.from(this.nativeSelect.options).forEach((option) => { option.selected = next.has(option.value); });
    if (emit) this.nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
  }

  syncFromNativeSelect(emit) {
    if (!this.nativeSelect) return;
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

  open() {
    if (this.disabled || this.isOpen) return;
    this.isOpen = true;
    this.panel.hidden = false;
    this.trigger.setAttribute('aria-expanded', 'true');
    const focusTarget = this.searchInput || this.optionRows.find(({ option }) => this.selectedValues.has(option.value))?.row.querySelector('input') || this.optionRows.find(({ option }) => !option.disabled)?.row.querySelector('input');
    focusTarget?.focus();
  }

  close(returnFocus = false) {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.panel.hidden = true;
    this.trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) this.trigger.focus();
  }

  toggle() { this.isOpen ? this.close(false) : this.open(); }

  getValue() { return this.options.filter((option) => this.selectedValues.has(option.value)).map((option) => option.value); }

  setValue(values, emit = true) {
    const allowed = new Set(uniqueValues(values));
    this.selectedValues = new Set(this.options.filter((option) => allowed.has(option.value)).map((option) => option.value));
    this.renderValue();
    this.syncNativeSelect();
    this.renderHiddenInputs();
    if (emit) this.emitChange();
    return this;
  }

  clear() { return this.setValue([]); }

  selectAll() { return this.setValue(this.options.filter((option) => !option.disabled).map((option) => option.value)); }
}

export function createMultiSelect(element, options) {
  return new ISUMultiSelect(element, options);
}

export class ISUFilterSelect extends ISUMultiSelect {}

export function createFilterSelect(element, options) {
  return new ISUFilterSelect(element, options);
}

