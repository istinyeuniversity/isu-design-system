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

const prices = [{ key: 'price', label: 'Fiyat', editor: 'decimal', min: '0', required: true, sortable: true }];
const items = [{ id: 'a', price: '1250.00' }, { id: 'b', price: '10' }, { id: 'c', price: '2' }];
function grid(options = {}) {
  const el = createEditableTable({ editMode: 'cell', columns: prices, rows: items, rowKey: 'id',
    pagination: true, pageSize: 2, showRemove: false, showAdd: false, ...options });
  document.body.append(el);
  return el;
}
function key(target, name, shiftKey = false) {
  return target.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, cancelable: true }));
}
function enter(el, value, action = 'Enter') {
  el.querySelector('td').click();
  const field = el.querySelector('input');
  edit(field, value);
  key(field, action);
}

it('cycles the shared header and keeps source identity and page during edits', () => {
  const el = grid();
  const sort = () => el.querySelector('th button').click();
  sort();
  expect(el.querySelector('td').textContent).toBe('2');
  el.setPage(2);
  enter(el, '1,25');
  expect(el.querySelector('[aria-current]').textContent).toBe('2');
  expect(el.getRows()[0].price).toBe('1.25');
  expect(el.getChanges().cells[0]).toMatchObject({ rowKey: 'a', original: '1250.00' });
  expect(el.querySelector('[data-feedback][title]').title).toContain('1250.00');
  el.setPage(1);
  expect(el.getRows()[0].price).toBe('1.25');
  sort();
  expect(el.querySelector('td').textContent).toBe('10');
  sort();
  expect(el.querySelector('td').textContent).toContain('1.25');
  el.setPageSize(0);
  expect(el.querySelectorAll('tbody tr')).toHaveLength(3);
});

it('normalizes equivalent decimals, cancels pending input and guards external refreshes', () => {
  const onDirtyChange = vi.fn();
  const el = grid({ onDirtyChange });
  expect(el.querySelector('.isu-button-primary').disabled).toBe(true);
  enter(el, '1250,00');
  expect(el.isDirty()).toBe(false);
  enter(el, '9007199254740993,000001');
  enter(el, '0', 'Escape');
  expect(el.getRows()[0].price).toBe('9007199254740993.000001');
  expect(el.setRows([])).toBe(false);
  enter(el, '1250');
  expect(el.isDirty()).toBe(false);
  expect(onDirtyChange.mock.calls).toEqual([[true], [false]]);
  enter(el, '7');
  el.resetCell('a', 'price');
  expect(el.getRows()).toEqual(items);
  enter(el, '8');
  expect(el.setRows([], { force: true })).toBe(true);
  expect(el.isDirty()).toBe(false);
});

it('retains an invalid editor on Enter and allows Escape', () => {
  const el = grid();
  enter(el, 'kırk');
  expect(el.querySelector('input').getAttribute('aria-invalid')).toBe('true');
  expect(el.querySelector('[role=alert]').textContent).toContain('sayı');
  expect(el.getRows()).toEqual(items);
  key(el.querySelector('input'), 'Escape');
  expect(el.querySelector('input')).toBeNull();
  expect(el.isDirty()).toBe(false);
});

it('validates unseen pages, associates the error and focuses the invalid cell', () => {
  const onSave = vi.fn(), onValidationError = vi.fn();
  const el = grid({ rows: [...items.slice(0, 2), { id: 'd', price: '-1' }], onSave, onValidationError });
  enter(el, '3');
  expect(el.save()).toBe(false);
  expect(onSave).not.toHaveBeenCalled();
  expect(onValidationError.mock.calls[0][0][0].rowKey).toBe('d');
  const cell = el.querySelector('td');
  expect(document.activeElement).toBe(cell);
  expect(document.getElementById(cell.getAttribute('aria-describedby')).textContent).toBeTruthy();
  expect(el.querySelector('[aria-current]').textContent).toBe('2');
  enter(el, '5');
  expect(el.save()).toBe(true);
});

it.each([false, new Error('offline')])('locks until settlement, retains edits and retries after %s', async failure => {
  let finish;
  const onSave = vi.fn(() => new Promise((resolve, reject) => {
    finish = () => failure === false ? resolve(false) : reject(failure);
  }));
  const onSaveError = vi.fn();
  const el = grid({ onSave, onSaveError });
  enter(el, '42');
  const request = el.saveAsync();
  el.save();
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(el.textContent).not.toContain('Kaydedildi');
  expect(onSave).toHaveBeenCalledTimes(1);
  el.cancel();
  expect(el.setRows([], { force: true })).toBe(false);
  finish();
  expect(await request).toBe(false);
  expect(onSaveError).toHaveBeenCalledWith(failure);
  expect(el.getRows()[0].price).toBe('42');
  expect(el.isDirty()).toBe(true);
  expect(el.querySelector('[role=alert]').textContent).toContain('kaydedilemedi');
  onSave.mockResolvedValueOnce(undefined);
  expect(await el.saveAsync()).toBe(true);
  expect(el.isDirty()).toBe(false);
  expect(el.textContent).toContain('Kaydedildi');
  enter(el, '9');
  el.cancel();
  expect(el.getRows()[0].price).toBe('42');
});

it('keeps interactive content safe and allows inspection while read-only', () => {
  const el = grid({ columns: [{ ...prices[0], render: row => {
    const button = document.createElement('button');
    button.textContent = row.price;
    button.onclick = () => button.setAttribute('aria-expanded','true');
    return button;
  } }, { key: 'name', label: 'Ad', render: () => '<img src=x>' }] });
  el.querySelector('td button').click();
  expect(el.querySelector('[aria-expanded=true]')).toBeTruthy();
  expect(el.querySelector('input,img')).toBeNull();
  el.setReadOnly(true);
  el.querySelector('td').click();
  expect(el.querySelector('input,.isu-editable-table-actions button')).toBeNull();
  expect(el.save()).toBe(false);
  el.setReadOnly(false);
  el.querySelector('td').click();
  expect(el.querySelector('input')).toBeTruthy();
});

it('moves roving focus, leaves text arrows alone, restores focus and lets Tab leave', () => {
  const el = grid({ columns: [...prices, { key: 'id', label: 'Kod' }] });
  const cells = el.querySelectorAll('td');
  el.focusCell('a', 'price');
  key(cells[0], 'End');
  expect(document.activeElement).toBe(cells[1]);
  key(cells[1], 'ArrowDown');
  expect(document.activeElement).toBe(cells[3]);
  expect(key(cells[3], 'Tab')).toBe(true);
  key(cells[3], 'Home');
  key(cells[2], 'F2');
  expect(key(document.activeElement, 'ArrowLeft')).toBe(true);
  key(document.activeElement, 'Escape');
  expect(document.activeElement).toBe(cells[2]);
  key(cells[2], 'Tab', true);
  expect(document.activeElement).toBe(cells[1]);
});

it('supports custom fields, row permissions and select keyboard defaults', () => {
  const el = grid({ columns: [{ ...columns[2], renderEditor: () => {
    const select = document.createElement('select');
    select.add(new Option('A','a'));
    return select;
  } }], canEdit: row => row.id === 'b' });
  el.querySelector('td').click();
  expect(el.querySelector('tbody select')).toBeNull();
  el.querySelectorAll('td')[1].click();
  expect(key(document.activeElement, 'Enter')).toBe(true);
  expect(key(document.activeElement, 'ArrowDown')).toBe(true);
  edit(document.activeElement, 'a');
  document.activeElement.blur();
  expect(el.getRows()[1].type).toBe('a');
});

it('deletes by source identity after sorting and restores structural changes', () => {
  const el = grid({ showAdd: true, showRemove: true });
  el.setSort({ key: 'price', dir: 'asc' });
  el.querySelector('td button').click();
  expect(el.getChanges().removed).toEqual([items[2]]);
  el.addRow({ id: 'd', price: '22' });
  expect(el.getChanges().added[0].id).toBe('d');
  expect(() => el.addRow(items[0])).toThrow();
  el.cancel();
  expect(el.getRows()).toEqual(items);
});

it('aborts field listeners and ignores late completions after destruction', async () => {
  const onSaveError = vi.fn();
  const el = grid({ onSave: async () => false, onSaveError });
  enter(el, '9');
  const request = el.saveAsync();
  el.destroy();
  expect(await request).toBe(false);
  expect(el.childElementCount).toBe(0);
  expect(onSaveError).not.toHaveBeenCalled();
  const inline = grid({ editMode: 'inline' });
  const input = inline.querySelector('input');
  inline.destroy();
  edit(input, '12');
  expect(inline.getRows()).toEqual(items);
});

it('keeps nulls when opened without typing and allows corrected external data', () => {
  const el = grid({ columns: [{ ...columns[0], required: false }], rows: [{ id: 'n', name: null }] });
  el.querySelector('td').click();
  key(document.activeElement, 'Enter');
  expect(el.getRows()[0].name).toBeNull();
  expect(el.isDirty()).toBe(false);
  el.querySelector('td').click();
  edit(document.activeElement, 'x');
  expect(el.setRows([])).toBe(false);
  el.cancel();
  expect(el.setRows([])).toBe(true);
});

it('checks decimal bounds exactly, including inputs beyond Number precision', () => {
  const el = grid({ columns: [{ ...prices[0], max: '9007199254740993.02' }] });
  enter(el, '9007199254740993,03');
  expect(el.validate()).toBe(false);
  enter(el, '9007199254740993,02');
  expect(el.validate()).toBe(true);
});

it('keeps the dirty snapshot through a synchronous exception and async read-only transition', async () => {
  const onSave = vi.fn().mockImplementationOnce(() => { throw new Error('offline'); }).mockResolvedValueOnce(true);
  const el = grid({ onSave });
  enter(el, '13');
  expect(el.save()).toBe(false);
  expect(el.isDirty()).toBe(true);
  const result = el.saveAsync();
  el.setReadOnly(true);
  expect(await result).toBe(true);
  expect(el.querySelector('.isu-editable-table-actions button')).toBeNull();
});

it('can independently hide actions and present non-data states as text', () => {
  const toolbar = document.createElement('h2');
  const el = grid({ showSave: false, showChangeCount: false, toolbar, loading: true });
  expect(el.firstElementChild).toBe(toolbar);
  expect(el.querySelector('td').textContent).toContain('Yükleniyor');
  expect(el.querySelectorAll('.isu-editable-table-actions button')).toHaveLength(1);
  expect(el.querySelector('button.isu-button-primary')).toBeNull();
  const error = grid({ error: '<img src=x>' });
  expect(error.querySelector('img')).toBeNull();
  expect(error.querySelector('[role=alert]').textContent).toBe('<img src=x>');
});

it('reports sort and paging, and honors a low blank order', () => {
  const onSort = vi.fn(), onPageChange = vi.fn();
  const el = grid({ columns: [{ ...prices[0], nulls: 'low' }], rows: [...items, { id: 'd', price: null }],
    onSort, onPageChange, pageSizeOptions: [2, 0] });
  el.setSort({ key: 'price', dir: 'asc' });
  expect(el.querySelector('td').textContent).toBe('');
  expect(onSort).toHaveBeenCalledWith({ key: 'price', dir: 'asc' });
  el.setPage(2);
  expect(onPageChange).toHaveBeenCalledWith(2, 2);
  expect(el.querySelectorAll('option')).toHaveLength(2);
});
