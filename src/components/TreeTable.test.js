import { afterEach, expect, it, vi } from 'vitest';
import { createTreeTable } from './TreeTable.js';

afterEach(() => {
  document.body.click();
  document.body.replaceChildren();
});

const columns = [{ key: 'name', label: 'Birim' }, { key: 'amount', label: 'Tutar', align: 'right', render: row => row.amount ?? 0 }];
const rows = [{ id: 1, name: '<b>Unit</b>', children: [{ id: 2, name: 'IT', children: [{ id: 3, name: 'İşlem' }] }] }];
const key = value => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true }));

it('preserves child expansion and renders text safely', () => {
  const onToggle = vi.fn();
  const el = createTreeTable({ columns, rows, onToggle });
  const body = el.querySelector('tbody');
  expect(body.rows[1].hidden).toBe(true);
  el.expandAll();
  expect(el.getExpanded()).toEqual(['1', '2']);
  expect(body.rows[2].hidden).toBe(false);
  el.toggle(1);
  expect(body.rows[2].hidden).toBe(true);
  el.toggle(1);
  expect(body.rows[2].hidden).toBe(false);
  expect(body.querySelector('b')).toBeNull();
  expect(body.rows[1].cells[1].textContent).toBe('0');
  expect(onToggle).toHaveBeenCalledWith('1', false);
});

it('moves between the visible nodes and returns focus when an ancestor closes', () => {
  const el = createTreeTable({ columns, rows });
  document.body.append(el);
  const first = el.querySelector('tbody button');
  first.focus();
  key('ArrowRight');
  key('ArrowDown');
  key('ArrowRight');
  key('End');
  expect(document.activeElement).toBe(el.querySelector('tbody').lastChild);
  key('ArrowLeft');
  expect(document.activeElement).toBe(el.querySelectorAll('tbody button')[1]);
  el.collapseAll();
  expect(document.activeElement).toBe(first);
  expect(first.getAttribute('aria-expanded')).toBe('false');
});

it('accepts custom child keys, row keys and live cell elements', () => {
  const link = document.createElement('a');
  const el = createTreeTable({ rowKey: 'code', childrenKey: 'units', defaultExpanded: ['x'],
    columns: [{ key: 'label', label: 'Name', render: () => link }], rows: [{ code: 'x', units: [{ code: 'y' }] }] });
  expect(el.getExpanded()).toEqual(['x']);
  expect(el.contains(link)).toBe(true);
});
