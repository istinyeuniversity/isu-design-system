import { afterEach, expect, it, vi } from 'vitest';
import { createFilterToolbar } from './FilterToolbar.js';

afterEach(() => {
  document.body.click();
  document.body.replaceChildren();
});

const filters = [
  { key: 'state', label: 'Durum', type: 'select', options: [{ value: 'a', label: 'Açık' }] },
  { key: 'from', label: 'Başlangıç', type: 'date', advanced: true },
];
it('counts criteria, displays selected labels, and clears chips with focus restoration', () => {
  const onChange = vi.fn();
  const el = createFilterToolbar({ filters, onChange });
  document.body.append(el);
  const toggle = el.querySelector('[aria-expanded]');
  toggle.click();
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  el.setValues({ state: 'a', query: '<b>x</b>' });
  expect(toggle.textContent).toContain('(2)');
  expect(el.querySelector('b')).toBeNull();
  expect(el.querySelector('.isu-filter-toolbar-tags').textContent).toContain('Açık');
  expect(el.querySelector('.isu-filter-toolbar-tags .isu-button').classList.contains('isu-button-xs')).toBe(true);
  el.querySelector('.isu-chip-remove').click();
  expect(document.activeElement.type).toBe('search');
  el.clear();
  expect(onChange).toHaveBeenCalledTimes(3);
  expect(el.getValues()).toEqual({ query: '', state: '', from: '' });
});

it('keeps custom actions and renders only configured select fields', () => {
  const action = document.createElement('button');
  const el = createFilterToolbar({ filters, actions: [action] });
  expect(el.querySelectorAll('select')).toHaveLength(1);
  expect(el.querySelector('.isu-filter-toolbar-bar').lastElementChild).toBe(action);
  el.setValues({ state: 'a' });
  expect(el.getValues().state).toBe('a');
});

it('preserves custom controls and handles multiple values', () => {
  const control = document.createElement('select');
  control.multiple = true;
  control.add(new Option('A', 'a'));
  control.add(new Option('B', 'b'));
  const el = createFilterToolbar({ search: false, filters: [{ label: 'Unit', key: 'unit', control }] });
  el.setValues({ unit: ['a', 'b'] });
  expect(el.getValues()).toEqual({ unit: ['a', 'b'] });
  el.clear();
  expect(control.selectedOptions.length).toBe(0);
});
