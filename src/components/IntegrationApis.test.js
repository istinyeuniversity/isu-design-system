import { afterEach, expect, it, vi } from 'vitest';
import { createDualListbox } from './DualListbox.js';
import { createFilterToolbar } from './FilterToolbar.js';
import { createNotificationMenu } from './NotificationMenu.js';
import { createEditableTable } from './EditableTable.js';
import { createTreeTable } from './TreeTable.js';
import { createDataTable } from './Table.js';

afterEach(() => {
  document.body.click();
  document.body.replaceChildren();
});

it('filters only candidates and never transfers hidden people', () => {
  const onChange = vi.fn();
  const picker = createDualListbox({
    items: ['Ada', 'Ali', 'Can'].map(label => ({ label, id: label })),
    value: ['Can'], onChange,
  });
  document.body.append(picker);
  const [source, target] = picker.querySelectorAll('fieldset');
  const [left, right] = picker.querySelectorAll('input[type=search]');
  left.value = 'A';
  right.value = 'Can';
  const member = target.querySelector('[type=checkbox]');
  member.click();
  picker.setSourceFilter(item => item.id === 'Ada');
  expect(member.isConnected && member.checked).toBe(true);
  expect([left.value, right.value]).toEqual(['A', 'Can']);
  expect(onChange).not.toHaveBeenCalled();
  source.querySelectorAll('button')[1].click();
  expect(picker.getValue()).toEqual(['Ada', 'Can']);
  picker.clearSearch('target');
  expect([left.value, right.value]).toEqual(['A', '']);
  picker.setSourceFilter(null);
  picker.focusSearch('target');
  expect(document.activeElement).toBe(right);
  expect(source.textContent).toContain('Ali');
});

it('formats chips and accessible names without changing queries or blocking clear', () => {
  const beforeClose = vi.fn(() => false);
  const bar = createFilterToolbar({ beforeClose, filters: [{
    key: 'date', type: 'date', label: 'Date', advanced: true,
    formatValue: value => value.split('-').reverse().join('.'),
  }], values: { date: '2027-01-20' } });
  const toggle = bar.querySelector('[aria-expanded]');
  toggle.click();
  toggle.click();
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  expect(bar.getValues().date).toBe('2027-01-20');
  expect(bar.textContent).toContain('20.01.2027');
  const remove = bar.querySelector('.isu-chip-remove');
  expect(remove.getAttribute('aria-label')).toContain('20.01.2027');
  remove.click();
  expect(bar.getValues().date).toBe('');
  bar.setValues({ date: '2027-01-20' });
  bar.clear();
  expect(bar.getValues().date).toBe('');
  expect(beforeClose).toHaveBeenCalledTimes(1);
});

it.each(['javascript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', 'file:///x', 'https://[', '  '])('rejects unsafe destinations: %s', viewAllHref => {
  expect(createNotificationMenu({ viewAllHref }).querySelector('a')).toBeNull();
});

it('preserves native modified clicks and only notifies plain clicks', () => {
  const onViewAll = vi.fn();
  const menu = createNotificationMenu({ viewAllHref: 'inbox.html', onViewAll });
  const link = menu.querySelector('a');
  expect(['Tümünü gör', 'View all']).toContain(link.textContent);
  for (const [type, button] of [['auxclick', 1], ['contextmenu', 2]]) {
    expect(link.dispatchEvent(new MouseEvent(type, { button, bubbles: true, cancelable: true }))).toBe(true);
  }
  expect(onViewAll).not.toHaveBeenCalled();
  expect(link.getAttribute('href')).toBe('inbox.html');
  link.addEventListener('click', event => {
    expect(event.defaultPrevented).toBe(false);
    event.preventDefault();
  });
  for (const props of [{ ctrlKey: true }, { metaKey: true }, {}]) {
    link.dispatchEvent(new MouseEvent('click', { ...props, cancelable: true }));
  }
  expect(onViewAll).toHaveBeenCalledTimes(1);
});

it('enforces native and programmatic limits across row lifecycle and scopes feedback', () => {
  const options = { columns: [{ key: 'name', label: 'Name', editor: 'text', maxLength: 80 }], rows: [{ name: 'X' }] };
  const table = createEditableTable({ ...options, savedMessage: n => 'Rows ' + n });
  document.body.append(table);
  const check = () => expect(table.querySelector('input').maxLength).toBe(80);
  check();
  table.addRow({ name: 'x'.repeat(81) });
  expect(table.save()).toBe(false);
  table.removeRow(0);
  check();
  table.cancel();
  check();
  expect(table.save()).toBe(true);
  expect(table.textContent).toContain('Rows 1');
  const other = createEditableTable(options);
  other.save();
  expect(other.textContent).not.toContain('Rows 1');
  table.querySelector('input').value = 'y'.repeat(81);
  expect(table.save()).toBe(false);
});

it('shares one disclosure across folder and label, excluding interactive children', () => {
  const tree = createTreeTable({
    rows: [{ id: 1, name: 'Unit', children: [{ id: 2, name: 'Team' }] }],
    columns: [{ key: 'name', label: 'Name' }], showFolderIcons: true,
    folderIcon: () => document.createElement('i'), toggleOnLabel: true,
  });
  const line = tree.querySelector('.isu-tree-table-line');
  const toggle = line.querySelector('button');
  expect(line.querySelectorAll('button')).toHaveLength(1);
  line.querySelector('i').click();
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  line.lastElementChild.click();
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  const link = document.createElement('a');
  line.lastElementChild.append(link);
  link.click();
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
});

it('delivers the row, identity and cancelable context event from any cell', () => {
  const row = { id: 'a', name: 'Ada' };
  const onRowContextMenu = vi.fn((data, id, event) => event.preventDefault());
  const table = createDataTable({ columns: [{ key: 'name', label: 'Name' }], rows: [row], rowKey: 'id', onRowContextMenu });
  const cell = table.querySelector('tbody td');
  expect(cell.parentElement.tabIndex).toBe(0);
  for (const event of [new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true, cancelable: true }),
    new KeyboardEvent('keydown', { key: 'F10', shiftKey: true, bubbles: true, cancelable: true })]) {
    cell.dispatchEvent(event);
    expect(onRowContextMenu).toHaveBeenLastCalledWith(row, 'a', event);
    expect(event.defaultPrevented).toBe(true);
  }
});

it.each([undefined, 'javascript:alert(1)'])('keeps the callback button without a usable notification link (%s)', viewAllHref => {
  const onViewAll = vi.fn();
  const menu = createNotificationMenu({ viewAllHref, onViewAll });
  document.body.append(menu);
  menu.open();
  const panel = menu.querySelector('[role=dialog]');
  expect(panel.querySelector('a')).toBeNull();
  panel.querySelector('button:last-child').click();
  expect(onViewAll).toHaveBeenCalledTimes(1);
  expect(panel.hidden).toBe(true);
});

it('only reuses keyboard-accessible controls as context menu targets', () => {
  const table = createDataTable({
    rows: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }],
    columns: [{ key: 'id', label: 'ID', render(row) {
      const button = document.createElement('button');
      if (row.id === 1) button.tabIndex = -1;
      if (row.id === 2) button.hidden = true;
      if (row.id === 3) button.disabled = true;
      return button;
    } }],
    onRowContextMenu() {},
  });
  expect(Array.from(table.querySelectorAll('tbody tr'), row => row.getAttribute('tabindex')))
    .toEqual(['0', '0', '0', null]);
});

it('allows silent updates without suppressing later filter callbacks or the close guard', () => {
  const onChange = vi.fn();
  const beforeClose = vi.fn(() => false);
  const bar = createFilterToolbar({ filters: [{ key: 'unit', label: 'Unit', advanced: true }], onChange, beforeClose });
  const toggle = bar.querySelector('[aria-expanded]');
  toggle.click();
  bar.setValues({ unit: 'Library' }, { notify: false });
  expect(bar.querySelector('.isu-chip').textContent).toContain('Library');
  toggle.click();
  expect(beforeClose).toHaveBeenCalledWith({ query: '', unit: 'Library' });
  bar.clear({ notify: false });
  expect(bar.querySelector('.isu-chip')).toBeNull();
  expect(onChange).not.toHaveBeenCalled();
  bar.setValues({ query: 'Ada' });
  bar.clear();
  expect(onChange).toHaveBeenCalledTimes(2);
});

it('updates folder icons only when their own expanded state changes and keeps disclosure focus', () => {
  const folderIcon = vi.fn((row, { expanded }) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.dataset.state = expanded ? 'open' : 'closed';
    return svg;
  });
  const tree = createTreeTable({
    rows: [1, 2].map(id => ({ id, name: String(id), children: [{ id: id + 2 }] })),
    columns: [{ key: 'name', label: 'Name' }], defaultExpanded: [1],
    showFolderIcons: true, folderIcon, toggleOnLabel: true,
  });
  document.body.append(tree);
  const states = () => Array.from(tree.querySelectorAll('svg'), svg => svg.dataset.state);
  const button = tree.querySelector('tbody button');
  expect(states()).toEqual(['open', 'closed']);
  tree.querySelector('svg').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(document.activeElement).toBe(button);
  expect(states()).toEqual(['closed', 'closed']);
  expect(folderIcon).toHaveBeenCalledTimes(3);
  tree.expandAll();
  tree.expandAll();
  expect(states()).toEqual(['open', 'open']);
  expect(folderIcon).toHaveBeenCalledTimes(5);
  tree.collapseAll();
  expect(states()).toEqual(['closed', 'closed']);
  expect(button.getAttribute('aria-expanded')).toBe('false');
});
