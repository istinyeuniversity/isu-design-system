import { afterEach, expect, it, vi } from 'vitest';
import { createEditableTable } from './EditableTable.js';

afterEach(() => {
  document.body.click();
  document.body.replaceChildren();
});

const columns = [
  { key: 'name', label: 'Ad', editor: 'text', required: true },
  { key: 'count', label: 'Adet', editor: 'number', min: 1, required: true },
  { key: 'type', label: 'Tür', editor: 'select', options: [{ value: 'a', label: 'A' }] },
  { key: 'date', label: 'Tarih', editor: 'date' },
  { key: 'total', label: 'Toplam', render: row => row.count * 2 },
];
const rows = [{ name: 'Ada', count: 2 }];
function edit(field, value) {
  field.value = value;
  field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input'));
}

it('validates drafts before save, updates computed cells and keeps caller rows immutable', () => {
  const onSave = vi.fn();
  const el = createEditableTable({ columns, rows, onSave });
  document.body.append(el);
  const [, number, date] = el.querySelectorAll('input');
  edit(number, '0');
  expect(el.save()).toBe(false);
  expect(onSave).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(number);
  edit(number, '4');
  edit(date, '2027-02-03');
  edit(el.querySelector('select'), 'a');
  expect(el.querySelector('tbody tr').cells[4].textContent).toBe('8');
  expect(el.save()).toBe(true);
  expect(onSave).toHaveBeenCalledWith([{ name: 'Ada', count: 4, type: 'a', date: '2027-02-03' }]);
  el.removeRow(0);
  el.addRow({ name: 'New' });
  el.cancel();
  expect(el.getRows()[0].count).toBe(4);
  expect(rows[0].count).toBe(2);
});

it('supports custom validity and cancellation of a rejected save', () => {
  const el = createEditableTable({ columns: [{ ...columns[0], validate: value => value === 'x' ? 'Invalid' : true }],
    rows, onSave: () => false });
  const input = el.querySelector('input');
  edit(input, 'x');
  expect(el.save()).toBe(false);
  expect(input.validationMessage).toBe('Invalid');
  edit(input, 'Name');
  expect(el.save()).toBe(false);
  el.cancel();
  expect(el.getRows()).toEqual(rows);
});

it('restores a focused cell with Escape and advances on Enter', () => {
  const el = createEditableTable({ columns, rows });
  document.body.append(el);
  const input = el.querySelector('input');
  input.focus();
  edit(input, 'x');
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(input.value).toBe('Ada');
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  expect(document.activeElement.type).toBe('number');
});
