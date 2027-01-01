import { afterEach, expect, it, vi } from 'vitest';
import { createDualListbox } from './DualListbox.js';

afterEach(() => {
  document.body.click();
  document.body.replaceChildren();
});

const items = [{ id: 1, label: 'Ada' }, { id: 2, label: 'Ece' }, { id: 3, label: 'Cem', disabled: true }];
it('moves selected entries and returns enabled entries only', () => {
  const onChange = vi.fn();
  const el = createDualListbox({ items, value: [3], onChange });
  document.body.append(el);
  const [send, , , backAll] = el.querySelectorAll('button');
  expect(send.disabled).toBe(true);
  el.querySelectorAll('input[type=checkbox]').forEach(box => box.click());
  send.click();
  expect(onChange).toHaveBeenCalledWith(['1', '2', '3']);
  backAll.click();
  expect(el.getValue()).toEqual(['3']);
});

it('transfers only visible results and submits the selected IDs', () => {
  const form = document.createElement('form');
  const el = createDualListbox({ items, name: 'members' });
  form.append(el);
  const search = el.querySelector('input');
  search.value = 'ada';
  search.dispatchEvent(new Event('input'));
  el.querySelectorAll('button')[1].click();
  expect(new FormData(form).getAll('members')).toEqual(['1']);
  el.setValue([2]);
  expect(el.getValue()).toEqual(['2']);
});

it('keeps hidden checks but transfers only visible records and never rechecks a moved ID', () => {
  const onChange = vi.fn();
  const picker = createDualListbox({ items, onChange });
  document.body.append(picker);
  const [source, target] = picker.querySelectorAll('fieldset');
  const [send, , back] = picker.querySelectorAll('button');
  source.querySelectorAll('[type=checkbox]').forEach(box => box.click());
  picker.setSourceFilter(item => item.id !== 1);
  picker.setSearch('source', 'Ece');
  const visible = source.querySelector('[type=checkbox]');
  picker.setSearch('source', 'Ece');
  expect(visible.checked).toBe(true);
  expect(source.contains(visible)).toBe(true);
  expect(onChange).not.toHaveBeenCalled();
  send.click();
  expect(onChange.mock.calls).toEqual([[['2']]]);
  picker.clearSearch('source');
  picker.setSourceFilter(null);
  expect(source.querySelector(':checked').value).toBe('1');
  target.querySelector('[type=checkbox]').click();
  picker.setSearch('target', 'missing');
  expect(back.disabled).toBe(true);
  picker.clearSearch('target');
  back.click();
  expect(onChange).toHaveBeenCalledTimes(2);
  expect(source.querySelector('[value="2"]').checked).toBe(false);
  expect(send.disabled).toBe(false);
});

it('replaces candidates without losing assignments, searches, target focus or valid pending checks', () => {
  const onChange = vi.fn();
  const form = document.createElement('form');
  const picker = createDualListbox({ items, value: [2], name: 'team', onChange });
  document.body.append(form);
  form.append(picker);
  const [source, target] = picker.querySelectorAll('fieldset');
  picker.setSearch('source', 'a');
  picker.setSearch('target', 'Ece');
  source.querySelector('[type=checkbox]').click();
  const member = target.querySelector('[type=checkbox]');
  member.click();
  member.focus();
  picker.setSourceItems([{ id: '1', label: 'Ada' }, { id: 4, label: 'Can' }]);
  expect(document.activeElement).toBe(member);
  expect(member.checked).toBe(true);
  expect(source.querySelector(':checked').value).toBe('1');
  expect(source.textContent).toContain('Can');
  expect([picker.getSearch('source'), picker.getSearch('target')]).toEqual(['a', 'Ece']);
  expect(new FormData(form).getAll('team')).toEqual(['2']);
  picker.setSourceItems([{ id: 2, label: 'Other' }, { id: 1, label: 'Ada', disabled: true }]);
  expect(picker.getValue()).toEqual(['2']);
  picker.setSourceItems([items[0]]);
  expect(source.querySelector(':checked')).toBeNull();
  expect(onChange).not.toHaveBeenCalled();
  target.querySelector('button').click();
  picker.clearSearch('source');
  expect(source.textContent).not.toContain('Ece');
  expect(new FormData(form).getAll('team')).toEqual([]);
});

it('restores candidate focus and respects new labels and disabled states after a return', () => {
  const picker = createDualListbox({ items, value: [2] });
  document.body.append(picker);
  const [source, target] = picker.querySelectorAll('fieldset');
  const updated = [items[0], { id: 2, label: 'Ece (IT)', disabled: true }];
  source.querySelector('[type=checkbox]').focus();
  picker.setSourceItems(updated);
  expect(document.activeElement).toBe(source.querySelector('[type=checkbox]'));
  picker.setSearch('source', 'missing');
  expect(document.activeElement).toBe(source.querySelector('[type=search]'));
  picker.clearSearch('source');
  target.querySelectorAll('button')[1].click();
  expect(source.textContent).toContain('Ece (IT)');
  expect(source.querySelector('[value="2"]').disabled).toBe(true);
});

it('isolates search state per instance and leaves non-searchable lists unfiltered', () => {
  const first = createDualListbox({ items });
  const second = createDualListbox({ items, searchable: false });
  first.setSearch('source', 'Ada');
  second.setSearch('source', 'Ada');
  expect(second.getSearch('source')).toBe('');
  expect(second.textContent).toContain('Ece');
  first.setSearch('source', '');
  expect(first.textContent).toContain('Ece');
});
