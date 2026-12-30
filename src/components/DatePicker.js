import { controlSize } from '../js/control-size.js';
import { addDays, addMonths, calendarDay, formatDate, isSameDay, parseDate, startOfDay, toIsoDate } from '../js/dates.js';
import { currentLocale, getConfig, getMessages } from '../js/config.js';

const LOCALES = {
  tr: {
    months: [
      'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
      'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
    ],
    weekdaysShort: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
    weekStartsOn: 1,
    format: 'DD.MM.YYYY',
    todayLabel: 'Bugün',
    clearLabel: 'Temizle',
    openCalendarLabel: 'Takvimi aç',
    prevMonthLabel: 'Önceki ay',
    nextMonthLabel: 'Sonraki ay',
    placeholderHint: 'GG.AA.YYYY',
  },
  en: {
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],
    weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    weekStartsOn: 1,
    format: 'DD/MM/YYYY',
    todayLabel: 'Today',
    clearLabel: 'Clear',
    openCalendarLabel: 'Open calendar',
    prevMonthLabel: 'Previous month',
    nextMonthLabel: 'Next month',
    placeholderHint: 'DD/MM/YYYY',
  },
};

let uidCounter = 0;
const uid = () => `isu-date-picker-${++uidCounter}`;

/**
 * @typedef {object} DatePickerLocale
 * @property {string[]} months 12 month names.
 * @property {string[]} weekdaysShort 7 short weekday names, Monday first.
 * @property {0 | 1} weekStartsOn 0 = Sunday, 1 = Monday.
 * @property {string} format Display/parse format using YYYY, MM, DD, M, D (e.g. 'DD.MM.YYYY').
 * @property {string} todayLabel
 * @property {string} clearLabel
 * @property {string} openCalendarLabel
 * @property {string} prevMonthLabel
 * @property {string} nextMonthLabel
 * @property {string} placeholderHint
 */

/**
 * @typedef {object} DatePickerOptions
 * @property {import('../js/control-size.js').ControlSize} [size='md']
 * @property {Date | string | number | null} [value=null] Initial date.
 * @property {Date | string | number} [min] Earliest selectable date.
 * @property {Date | string | number} [max] Latest selectable date.
 * @property {'tr' | 'en' | DatePickerLocale} [locale='tr'] Built-in locale or a full custom locale.
 * @property {string} [format] Overrides the locale format (YYYY, MM, DD, M, D).
 * @property {string} [placeholder] Defaults to the locale's `placeholderHint`.
 * @property {(date: Date) => boolean} [disableDates] Return true to disable a date.
 * @property {boolean} [showToday=true]
 * @property {boolean} [showClear=true]
 * @property {boolean} [disabled=false]
 * @property {boolean} [required=false]
 * @property {string} [name] Name of the text input; a submitted form carries the displayed (formatted) date.
 * @property {string} [id]
 * @property {string} [ariaLabel]
 * @property {(date: Date | null) => void} [onChange]
 * @property {() => void} [onOpen]
 * @property {() => void} [onClose]
 */

/**
 * @typedef {object} DatePickerInstance
 * @property {() => Date | null} getValue
 * @property {(date: Date | string | number | null) => void} setValue
 * @property {() => void} open
 * @property {() => void} close
 * @property {() => void} disable
 * @property {() => void} enable
 * @property {() => void} destroy Removes document listeners; call when unmounting.
 */

/**
 * Date input with a keyboard-accessible calendar popover (tr/en locales).
 * @param {DatePickerOptions} [options]
 * @returns {HTMLDivElement & DatePickerInstance}
 */
export function createDatePicker(options = {}) {
  return createPicker(options, false);
}

/**
 * @typedef {{start: Date, end: Date}} DateRange
 * @typedef {{start: Date | string | number, end: Date | string | number}} DateRangeValue
 * @typedef {Omit<DatePickerOptions, 'value' | 'name' | 'onChange' | 'locale'> & {
 *   value?: DateRangeValue | null,
 *   locale?: 'tr' | 'en',
 *   startName?: string,
 *   endName?: string,
 *   inputs?: [HTMLInputElement, HTMLInputElement],
 *   showPresets?: boolean,
 *   onChange?: (value: DateRange | null) => void
 * }} DateRangePickerOptions
 * @typedef {Omit<DatePickerInstance, 'getValue' | 'setValue'> & {
 *   getValue: () => DateRange | null,
 *   setValue: (value: DateRangeValue | null) => boolean
 * }} DateRangePickerInstance
 */

/**
 * Select an inclusive range on one calendar. Only complete ranges are submitted.
 * @param {DateRangePickerOptions} [options]
 * @returns {HTMLDivElement & DateRangePickerInstance}
 */
export function createDateRangePicker(options = {}) {
  return createPicker(options, true);
}

function createPicker({
  size,
  startName, endName, inputs, showPresets = true,
  value = null,
  min,
  max,
  locale = currentLocale('tr'),
  format,
  placeholder,
  disableDates,
  showToday = true,
  showClear = true,
  disabled = false,
  required = false,
  name,
  id,
  ariaLabel,
  onChange,
  onOpen,
  onClose,
}, range) {
  const L = typeof locale === 'object'
    ? { ...LOCALES.tr, ...locale }
    : (LOCALES[locale] || LOCALES.tr);
  const fmt = format || L.format;
  const hint = range && format ? format : L.placeholderHint;
  const placeholderText = placeholder || (range ? hint + ' – ' + hint : hint);
  const messages = range ? { ...getMessages(locale), ...getConfig().labels } : {};
  const text = key => messages['dateRange.' + key];
  const minDate = calendarDay(min);
  const maxDate = calendarDay(max);

  let selected = null;
  let end = null;
  let draft = null;
  let focusedDate = startOfDay(new Date());
  let view = addMonths(focusedDate, 0);
  let isOpen = false;

  const root = document.createElement('div');
  root.className = range ? 'isu-date-picker isu-date-range-picker' : 'isu-date-picker';
  const rootId = id || uid();
  const popoverId = `${rootId}-popover`;
  const monthLabelId = `${rootId}-label`;

  const inputWrap = document.createElement('div');
  inputWrap.className = 'isu-date-picker-input-wrap ' + controlSize(size);

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'isu-date-picker-input';
  input.id = rootId;
  input.placeholder = placeholderText;
  input.autocomplete = 'off';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-haspopup', 'dialog');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', popoverId);
  if (!range && name) input.name = name;
  if (required) input.required = true;
  if (disabled) input.disabled = true;
  if (ariaLabel || range) input.setAttribute('aria-label', ariaLabel || text('label'));

  const fields = range ? inputs || [startName, endName].map(fieldName => {
    const field = document.createElement('input');
    if (fieldName) field.name = fieldName;
    return field;
  }) : [];
  for (const field of fields) {
    field.type = 'hidden';
    field.disabled = disabled;
    root.append(field);
  }

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'isu-date-picker-trigger';
  trigger.setAttribute('aria-label', L.openCalendarLabel);
  trigger.tabIndex = -1;
  trigger.innerHTML = `<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <rect x="3" y="5" width="18" height="16" rx="2"/>
    <path d="M7 3v4m10-4v4M3 11h18"/>
  </svg>`;
  if (disabled) trigger.disabled = true;

  inputWrap.appendChild(input);
  inputWrap.appendChild(trigger);
  root.appendChild(inputWrap);

  const popover = document.createElement('div');
  popover.className = 'isu-date-picker-popover';
  popover.id = popoverId;
  popover.setAttribute('role', 'dialog');
  popover.setAttribute('aria-label', L.openCalendarLabel);
  popover.hidden = true;

  const header = document.createElement('div');
  header.className = 'isu-date-picker-header';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'isu-date-picker-prev';
  prevBtn.setAttribute('aria-label', L.prevMonthLabel);
  prevBtn.innerHTML = '<span aria-hidden="true">‹</span>';

  const monthLabel = document.createElement('div');
  monthLabel.className = 'isu-date-picker-month-year';
  monthLabel.setAttribute('aria-live', 'polite');
  monthLabel.id = monthLabelId;

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'isu-date-picker-next';
  nextBtn.setAttribute('aria-label', L.nextMonthLabel);
  nextBtn.innerHTML = '<span aria-hidden="true">›</span>';

  header.appendChild(prevBtn);
  header.appendChild(monthLabel);
  header.appendChild(nextBtn);
  popover.appendChild(header);

  const weekdaysRow = document.createElement('div');
  weekdaysRow.className = 'isu-date-picker-weekdays';
  weekdaysRow.setAttribute('role', 'row');
  for (let i = 0; i < 7; i++) {
    const cell = document.createElement('div');
    cell.className = 'isu-date-picker-weekday';
    cell.setAttribute('role', 'columnheader');
    cell.textContent = L.weekdaysShort[i];
    weekdaysRow.appendChild(cell);
  }
  popover.appendChild(weekdaysRow);

  const grid = document.createElement('div');
  grid.className = 'isu-date-picker-grid';
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-labelledby', monthLabelId);
  if (range) grid.setAttribute('aria-multiselectable', 'true');
  popover.appendChild(grid);

  const status = document.createElement('div');
  if (range) {
    status.className = 'isu-date-range-status';
    status.setAttribute('role', 'status');
    popover.append(status);
  }

  let todayBtn = null;
  let clearBtn = null;
  const presets = [];
  if (showToday || showClear || (range && showPresets)) {
    const footer = document.createElement('div');
    footer.className = 'isu-date-picker-footer';
    if (showToday) {
      todayBtn = document.createElement('button');
      todayBtn.type = 'button';
      todayBtn.className = 'isu-date-picker-today-btn';
      todayBtn.textContent = L.todayLabel;
      footer.appendChild(todayBtn);
    }
    if (range && showPresets) {
      for (const [key, days] of [['week', 7], ['month', 30], ['current', 0]]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'isu-date-picker-today-btn';
        button.textContent = text(key);
        const interval = () => {
          const today = startOfDay(new Date());
          const y = today.getFullYear(), m = today.getMonth();
          return days ? { start: addDays(today, 1 - days), end: today }
            : { start: new Date(y, m, 1), end: new Date(y, m + 1, 0) };
        };
        button.addEventListener('click', () => {
          if (setValue(interval())) close();
        });
        presets.push({ button, interval });
        footer.append(button);
      }
    }
    if (showClear) {
      clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'isu-date-picker-clear-btn';
      clearBtn.textContent = L.clearLabel;
      footer.appendChild(clearBtn);
    }
    popover.appendChild(footer);
  }

  root.appendChild(popover);

  function isDateDisabled(date) {
    const d = startOfDay(date);
    if (minDate && d < minDate) return true;
    if (maxDate && d > maxDate) return true;
    if (typeof disableDates === 'function' && disableDates(new Date(d))) return true;
    return false;
  }

  function valid(start, finish) {
    if (!start || !finish || start > finish || isDateDisabled(start)) return false;
    if (start.getTime() === finish.getTime()) return true;
    if (isDateDisabled(finish)) return false;
    if (disableDates) {
      for (let d = addDays(start, 1); d < finish; d = addDays(d, 1)) {
        if (isDateDisabled(d)) return false;
      }
    }
    return true;
  }

  function renderHeader() {
    monthLabel.textContent = `${L.months[view.getMonth()]} ${view.getFullYear()}`;
  }

  function renderGrid() {
    grid.replaceChildren();
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const startOffset = (first.getDay() - L.weekStartsOn + 7) % 7;
    let day = addDays(first, -startOffset);
    const today = startOfDay(new Date());

    for (let r = 0; r < 6; r++) {
      const row = document.createElement('div');
      row.className = 'isu-date-picker-row';
      row.setAttribute('role', 'row');
      for (let c = 0; c < 7; c++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'isu-date-picker-day';
        cell.setAttribute('role', 'gridcell');
        cell.textContent = String(day.getDate());
        cell.dataset.year = day.getFullYear();
        cell.dataset.month = day.getMonth();
        cell.dataset.date = day.getDate();
        const outside = day.getMonth() !== view.getMonth();
        if (outside) cell.classList.add('isu-date-picker-day-outside');
        if (isSameDay(day, today)) cell.classList.add('isu-date-picker-day-today');
        const firstDay = draft || selected;
        const inside = range && !draft && selected && day > selected && day < end;
        const isSel = isSameDay(day, firstDay) || (range && !draft && isSameDay(day, end));
        if (inside) cell.classList.add('isu-date-picker-day-between');
        if (isSel) cell.classList.add('isu-date-picker-day-selected');
        const dis = isDateDisabled(day);
        if (dis) {
          cell.classList.add('isu-date-picker-day-disabled');
          cell.setAttribute('aria-disabled', 'true');
          cell.disabled = true;
        }
        cell.setAttribute('aria-selected', String(Boolean(isSel || inside)));
        cell.setAttribute('aria-label', formatDate(day, fmt));
        const isFocused = isSameDay(day, focusedDate);
        cell.tabIndex = isFocused ? 0 : -1;
        row.appendChild(cell);
        day = addDays(day, 1);
      }
      grid.appendChild(row);
    }
  }

  function render() {
    renderHeader();
    renderGrid();
    if (!grid.querySelector('[tabindex="0"]:enabled')) {
      const first = grid.querySelector('button:enabled:not(.isu-date-picker-day-outside)');
      if (first) first.tabIndex = 0;
    }
  }

  function focusGrid() {
    const cell = grid.querySelector('[tabindex="0"]:enabled');
    (cell || nextBtn).focus();
  }

  function cellDate(cell) {
    const { year, month, date } = cell.dataset;
    return new Date(Number(year), Number(month), Number(date));
  }

  function open() {
    if (isOpen || input.disabled) return;
    isOpen = true;
    focusedDate = selected ? new Date(selected) : startOfDay(new Date());
    if (minDate && focusedDate < minDate) focusedDate = minDate;
    if (maxDate && focusedDate > maxDate) focusedDate = maxDate;
    if (range) {
      status.textContent = text('start');
      if (todayBtn) todayBtn.disabled = isDateDisabled(new Date());
      for (const { button, interval } of presets) {
        const { start, end } = interval();
        button.disabled = !valid(start, end);
      }
    }
    view = addMonths(focusedDate, 0);
    render();
    popover.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    focusGrid();
    if (typeof onOpen === 'function') onOpen();
  }

  function close({ returnFocus = true } = {}) {
    if (!isOpen) return;
    draft = null;
    isOpen = false;
    popover.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    if (returnFocus) input.focus();
    if (typeof onClose === 'function') onClose();
  }

  function getValue() {
    if (!selected) return null;
    const start = new Date(selected);
    return range ? { start, end: new Date(end) } : start;
  }

  function display() {
    if (!selected) return '';
    return formatDate(selected, fmt) + (range ? ' – ' + formatDate(end, fmt) : '');
  }

  function setValue(next, { fire = true } = {}) {
    const start = calendarDay(range ? next?.start : next);
    const finish = range ? calendarDay(next?.end) : start;
    if (next != null && !valid(start, finish)) return false;
    const changed = selected?.getTime() !== start?.getTime() || end?.getTime() !== finish?.getTime();
    selected = start;
    end = finish;
    draft = null;
    input.value = display();
    input.setCustomValidity('');
    const changedFields = [];
    fields.forEach((field, i) => {
      const iso = toIsoDate(i ? end : selected);
      if (field.value !== iso) changedFields.push(field);
      field.value = iso;
    });
    if (selected) {
      focusedDate = new Date(selected);
      view = addMonths(selected, 0);
    }
    if (isOpen) {
      if (range) status.textContent = text('start');
      render();
    }
    if (changed && fire) {
      for (const field of changedFields) field.dispatchEvent(new Event('change', { bubbles: true }));
      onChange?.(getValue());
    }
    return true;
  }

  function chooseDay(day) {
    if (!range) {
      setValue(day);
    } else if (!draft) {
      draft = day;
      status.textContent = formatDate(day, fmt) + ' · ' + text('end');
      moveFocus(day);
      return;
    } else {
      const pair = day < draft ? { start: day, end: draft } : { start: draft, end: day };
      if (!setValue(pair)) {
        status.textContent = text('invalid');
        return;
      }
    }
    close();
  }

  function moveFocus(newDate) {
    focusedDate = startOfDay(newDate);
    if (focusedDate.getMonth() !== view.getMonth()
      || focusedDate.getFullYear() !== view.getFullYear()) {
      view = addMonths(focusedDate, 0);
    }
    render();
    focusGrid();
  }

  trigger.addEventListener('click', () => {
    if (isOpen) close({ returnFocus: false });
    else open();
  });
  for (const [button, offset] of [[prevBtn, -1], [nextBtn, 1]]) {
    button.addEventListener('click', () => {
      view = addMonths(view, offset);
      render();
    });
  }

  if (todayBtn) {
    todayBtn.addEventListener('click', () => {
      const today = startOfDay(new Date());
      if (!isDateDisabled(today)) {
        setValue(range ? { start: today, end: today } : today);
        close();
      } else {
        view = new Date(today.getFullYear(), today.getMonth(), 1);
        focusedDate = today;
        render();
      }
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      setValue(null);
      close();
    });
  }

  grid.addEventListener('click', (e) => {
    const cell = e.target.closest('.isu-date-picker-day');
    if (!cell || cell.disabled) return;
    chooseDay(cellDate(cell));
  });

  grid.addEventListener('focusin', event => {
    focusedDate = cellDate(event.target);
  });

  grid.addEventListener('keydown', (e) => {
    let next = null;
    if (e.key === 'ArrowLeft') next = addDays(focusedDate, -1);
    else if (e.key === 'ArrowRight') next = addDays(focusedDate, 1);
    else if (e.key === 'ArrowUp') next = addDays(focusedDate, -7);
    else if (e.key === 'ArrowDown') next = addDays(focusedDate, 7);
    else if (e.key === 'PageUp') next = addMonths(focusedDate, e.shiftKey ? -12 : -1);
    else if (e.key === 'PageDown') next = addMonths(focusedDate, e.shiftKey ? 12 : 1);
    else if (e.key === 'Home') {
      const dow = (focusedDate.getDay() - L.weekStartsOn + 7) % 7;
      next = addDays(focusedDate, -dow);
    } else if (e.key === 'End') {
      const dow = (focusedDate.getDay() - L.weekStartsOn + 7) % 7;
      next = addDays(focusedDate, 6 - dow);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isDateDisabled(focusedDate)) {
        chooseDay(focusedDate);
      }
      return;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    } else if (e.key === 'Tab') {
      return; // allow default tab behavior
    } else {
      return;
    }
    e.preventDefault();
    if (next) {
      const direction = next < focusedDate ? -1 : 1;
      // Skip blocked dates without getting stuck on a fully disabled calendar.
      for (let step = 0; step < 366; step++) {
        if ((minDate && next < minDate) || (maxDate && next > maxDate)) return;
        if (!isDateDisabled(next)) return moveFocus(next);
        next = addDays(next, direction);
      }
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitInputText();
      close();
    } else if (e.key === 'ArrowDown' && !isOpen) {
      e.preventDefault();
      open();
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  });

  function commitInputText() {
    const raw = input.value.trim();
    if (raw === '') {
      setValue(null);
      return;
    }
    const parts = range ? raw.split(/\s*(?:–|—|\s-\s)\s*/) : [raw];
    const start = parseDate(parts[0], fmt);
    const finish = range ? parseDate(parts[1], fmt) : start;
    if (parts.length === (range ? 2 : 1) && start && finish && setValue(range ? { start, end: finish } : start)) return;
    if (range) input.setCustomValidity(text('invalid'));
    else input.value = display();
  }

  if (range) {
    input.addEventListener('input', () => {
      if (!input.value) setValue(null);
      else input.setCustomValidity(text('invalid'));
    });
    input.addEventListener('change', commitInputText);
    input.addEventListener('click', open);
  }
  popover.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  });

  input.addEventListener('blur', () => {
    if (!range && input.value !== display()) commitInputText();
  });
  root.addEventListener('focusout', event => {
    if (event.relatedTarget && !root.contains(event.relatedTarget)) close({ returnFocus: false });
  });

  popover.addEventListener('mousedown', (e) => {
    if (!e.target.closest('button')) {
      e.preventDefault();
    }
  });

  function onDocMouseDown(e) {
    if (!isOpen) return;
    if (root.contains(e.target)) return;
    close({ returnFocus: false });
  }
  document.addEventListener('mousedown', onDocMouseDown);

  if (!setValue(value, { fire: false })) setValue(null, { fire: false });
  const initial = getValue();
  input.defaultValue = display();
  function onReset(event) {
    if (input.form !== event.target) return;
    close({ returnFocus: false });
    setValue(initial, { fire: false });
  }
  if (range) document.addEventListener('reset', onReset);
  render();

  root.getValue = getValue;
  root.setValue = (d) => setValue(d);
  root.open = open;
  root.close = () => close();
  root.disable = () => {
    fields.forEach(field => { field.disabled = true; });
    input.disabled = true;
    trigger.disabled = true;
    if (isOpen) close({ returnFocus: false });
  };
  root.enable = () => {
    fields.forEach(field => { field.disabled = false; });
    input.disabled = false;
    trigger.disabled = false;
  };
  root.destroy = () => {
    document.removeEventListener('mousedown', onDocMouseDown);
    document.removeEventListener('reset', onReset);
  };

  return root;
}
