import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDatePicker, createDateRangePicker, init } from '../js/index.js';

const value = { start: '2026-12-01', end: '2026-12-15' };
const day = (root, label) => root.querySelector('[role=gridcell][aria-label="' + label + '"]');
const data = () => Object.fromEntries(new FormData(document.querySelector('form')));
const key = (el, key) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
let picker;

function mount(options = {}) {
  const form = document.createElement('form');
  picker = createDateRangePicker({ startName: 'start', endName: 'end', value, ...options });
  form.append(picker);
  document.body.append(form);
  return picker.querySelector('[role=combobox]');
}

afterEach(() => {
  picker?.destroy();
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('Date range picker', () => {
  it('commits once, orders clicks and highlights the inclusive interval', () => {
    const onChange = vi.fn();
    const input = mount({ onChange });
    picker.open();
    day(picker, '12.12.2026').click();
    expect(data()).toEqual(value);
    expect(onChange).not.toHaveBeenCalled();
    day(picker, '09.12.2026').click();
    expect(input.value).toBe('09.12.2026 – 12.12.2026');
    expect(data()).toEqual({ start: '2026-12-09', end: '2026-12-12' });
    expect(onChange).toHaveBeenCalledTimes(1);
    picker.open();
    expect(picker.querySelectorAll('[aria-selected=true]')).toHaveLength(4);
    expect(picker.querySelectorAll('.isu-date-picker-day-between')).toHaveLength(2);
    day(picker, '04.12.2026').click();
    key(picker.querySelector('[role=grid]'), 'Escape');
    expect(input.value).toBe('09.12.2026 – 12.12.2026');
  });

  it('accepts a single day and spans a year boundary via the keyboard', () => {
    const input = mount({ value: { start: '2026-12-31', end: '2026-12-31' } });
    key(input, 'ArrowDown');
    expect(document.activeElement).toBe(day(picker, '31.12.2026'));
    key(document.activeElement, 'Enter');
    key(document.activeElement, 'ArrowRight');
    expect(document.activeElement).toBe(day(picker, '01.01.2027'));
    key(document.activeElement, 'Enter');
    expect(data()).toEqual({ start: '2026-12-31', end: '2027-01-01' });
    expect(document.activeElement).toBe(input);
  });

  it('rejects invalid, reversed, blocked and out-of-bounds ranges', () => {
    mount({ value: null, min: '2026-02-01', max: '2026-02-28', disableDates: d => d.getDate() === 12 });
    for (const [start, end] of [
      ['2026-02-29', '2026-02-29'], ['2026-02-10', '2026-02-01'],
      ['2026-01-31', '2026-02-03'], ['2026-02-15', '2026-03-01'],
      ['2026-02-10', '2026-02-15'],
    ]) expect(picker.setValue({ start, end })).toBe(false);
    expect(picker.getValue()).toBeNull();
    picker.open();
    expect(day(picker, '12.02.2026').disabled).toBe(true);
    day(picker, '10.02.2026').click();
    day(picker, '14.02.2026').click();
    expect(picker.querySelector('[role=status]').textContent).toContain('Geçerli');
    expect(picker.getValue()).toBeNull();
  });

  it('validates typed dates, clears, resets and toggles form participation', () => {
    const input = mount({ locale: 'en', required: true, disabled: true });
    expect(data()).toEqual({});
    picker.enable();
    input.value = '31/02/2026 – 04/03/2026';
    key(input, 'Enter');
    expect(input.checkValidity()).toBe(false);
    input.value = '29/02/2028 – 01/03/2028';
    key(input, 'Enter');
    expect(input.checkValidity()).toBe(true);
    expect(data().start).toBe('2028-02-29');
    picker.open();
    picker.querySelector('.isu-date-picker-clear-btn').click();
    expect(input.checkValidity()).toBe(false);
    expect(data()).toEqual({ start: '', end: '' });
    input.form.reset();
    expect(data()).toEqual(value);
    expect(input.value).toBe('01/12/2026 – 15/12/2026');
    picker.disable();
    picker.open();
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('computes inclusive presets in local calendar days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2028, 1, 3, 12));
    mount({ value: null });
    for (const [label, start, end] of [
      ['Bugün', '2028-02-03', '2028-02-03'],
      ['Son 7 gün', '2028-01-28', '2028-02-03'],
      ['Son 30 gün', '2028-01-05', '2028-02-03'],
      ['Bu ay', '2028-02-01', '2028-02-29'],
    ]) {
      picker.open();
      Array.from(picker.querySelectorAll('button')).find(b => b.textContent === label).click();
      expect(data()).toEqual({ start, end });
    }
  });

  it('upgrades two date inputs once and notifies listeners after both values update', () => {
    document.body.innerHTML = '<form><div data-isu-date-range-picker><input type="date" name="start"><input type="date" name="end"></div></form>';
    const start = document.querySelector('input');
    const listener = vi.fn(() => data());
    start.addEventListener('change', listener);
    init();
    init();
    picker = document.querySelector('.isu-date-range-picker');
    expect(document.querySelectorAll('[role=combobox]')).toHaveLength(1);
    picker.setValue(value);
    expect(listener.mock.results[0].value).toEqual(value);
    const copy = picker.getValue();
    copy.start.setDate(20);
    expect(picker.getValue().start.getDate()).toBe(1);
  });

  it('skips unavailable days and cancels a draft on outside click', () => {
    const input = mount({ value: { start: '2026-12-01', end: '2026-12-01' }, min: '2026-12-01', max: '2026-12-04',
      disableDates: date => date.getDate() === 2 });
    picker.open();
    expect(document.activeElement).toBe(day(picker, '01.12.2026'));
    key(document.activeElement, 'ArrowRight');
    expect(document.activeElement).toBe(day(picker, '03.12.2026'));
    key(document.activeElement, 'Enter');
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(data().start).toBe('2026-12-01');
    expect(data().end).toBe('2026-12-01');
  });

  it('keeps single date selection on the same calendar', () => {
    const onChange = vi.fn();
    picker = createDatePicker({ value: value.start, onChange });
    picker.open();
    day(picker, '10.12.2026').click();
    expect(onChange).toHaveBeenCalledWith(new Date(2026, 11, 10));
    expect(picker.getValue()).toEqual(new Date(2026, 11, 10));
    expect(picker.querySelector('[role=dialog]').hidden).toBe(true);
  });
});
