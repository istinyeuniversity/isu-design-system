import { afterEach, expect, it } from 'vitest';
import { createDataTable, createTable } from './Table.js';

const columns = [{ key: 'name', label: 'Name', sortable: true }, { key: 'id', label: 'ID', align: 'right' }];
const rows = [{ id: 1, name: 'Ada' }, { id: 2, name: 'Bora' }, { id: 3, name: 'Ada' }];
afterEach(() => document.body.replaceChildren());

it('selects the current filter across pages and preserves unrelated selections', () => {
  const table = createDataTable({ columns, rows, selectable: 'multiple', pageSize: 1 });
  document.body.append(table);
  table.setSearch('Ada');
  table.querySelector('thead input').click();
  expect(table.getSelectedRows()).toEqual([rows[0], rows[2]]);
  table.setSearch('');
  expect(table.querySelector('thead input').indeterminate).toBe(true);
  table.setSearch('Bora');
  expect(table.querySelector('thead input').checked).toBe(false);
  table.querySelector('thead input').click();
  expect(table.getSelectedRows()).toEqual(rows);
});

it('retains checkbox and sorting focus', () => {
  const table = createDataTable({ columns, rows, selectable: 'multiple' });
  document.body.append(table);
  const box = table.querySelector('tbody input');
  box.focus();
  box.click();
  expect(document.activeElement).toBe(box);
  const sort = table.querySelector('thead button');
  sort.focus();
  sort.click();
  expect(document.activeElement).toBe(table.querySelector('thead button'));
});

it('keeps page, selection, sort and widths during visibility and loading changes', () => {
  const table = createDataTable({ columns, rows, selectable: 'multiple', defaultSelected: [1],
    defaultSort: { key: 'name', dir: 'asc' }, resizable: true, pageSize: 1, defaultPage: 2 });
  table.setColumnWidth('name', 148);
  table.setColumnVisibility('name', false);
  expect(table.getVisibleColumns()).toEqual(['id']);
  expect(table.querySelectorAll('col')).toHaveLength(2);
  table.setColumnVisibility('id', false);
  expect(table.getVisibleColumns()).toEqual(['id']);
  table.setLoading(true);
  expect(table.getAttribute('aria-busy')).toBe('true');
  expect(table.querySelector('[role=status]')).toBeTruthy();
  table.setLoading(false);
  table.setColumnVisibility('name', true);
  expect(table.querySelector('col[data-col-key=name]').style.width).toBe('148px');
  expect(table.getSelectedRows()).toEqual([rows[0]]);
  expect(table.getPage()).toBe(2);
  expect(table.getSort().key).toBe('name');
});

it('keeps native table semantics, zero values and safe empty text', () => {
  const table = createTable({ headers: ['n'], rows: [{ n: 0 }], align: ['right'], striped: true, bordered: true });
  expect(table.tagName).toBe('TABLE');
  expect(table.rows[1].cells[0].textContent).toBe('0');
  expect(table.querySelectorAll('.isu-data-table-align-right')).toHaveLength(2);
  expect(createTable({ emptyText: '<b>empty</b>' }).textContent).toBe('<b>empty</b>');
});
