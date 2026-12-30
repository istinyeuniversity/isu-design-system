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
