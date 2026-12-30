import { afterEach, expect, it, vi } from 'vitest';
import { createTree } from './Tree.js';

const items = [{ id: 1, label: 'Units', children: [{ id: 2, label: 'IT' }, { id: 3, label: 'Law' }] }];
afterEach(() => document.body.replaceChildren());

it('retains single selection and restores expansion after search', () => {
  const tree = createTree({ items, selected: 2 });
  expect(tree.getSelected()).toBe('2');
  tree.setSearch('Law');
  expect(tree.getExpanded()).toEqual(['1']);
  expect(tree.querySelector('[data-tree-id="2"]').hidden).toBe(true);
  tree.setSearch('');
  expect(tree.getExpanded()).toEqual([]);
  expect(tree.querySelector('[data-tree-id="2"]').hidden).toBe(false);
});

it('propagates checks, exposes mixed parents and supports keyboard collapse', () => {
  const onSelectionChange = vi.fn();
  const tree = createTree({ items, checkboxes: true, cascade: true, onSelectionChange });
  document.body.append(tree);
  tree.expandAll();
  const [parent, child] = tree.querySelectorAll('input');
  child.click();
  expect(parent.indeterminate).toBe(true);
  expect(tree.firstChild.getAttribute('aria-checked')).toBe('mixed');
  expect(onSelectionChange).toHaveBeenCalledWith(['2']);
  parent.click();
  expect(tree.getSelectedIds()).toEqual(['1', '2', '3']);
  const key = value => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true }));
  key('ArrowDown');
  key(' ');
  expect(tree.getSelectedIds()).toEqual(['3']);
  tree.collapseAll();
  expect(document.activeElement).toBe(tree.firstChild);
  expect(tree.getExpanded()).toEqual([]);
});

it('keeps independent selection when cascade is off', () => {
  const tree = createTree({ items, selectionMode: 'multiple' });
  tree.select(1);
  expect(tree.getSelectedIds()).toEqual(['1']);
});
