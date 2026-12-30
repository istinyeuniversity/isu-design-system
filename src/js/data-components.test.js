import { afterEach, expect, it, vi } from 'vitest';
import { initAuto } from './auto-init.js';

afterEach(() => document.body.replaceChildren());

it.each(['tree-table', 'editable-table', 'dual-listbox', 'filter-toolbar', 'notification-menu'])(
  'initializes %s hosts only once', name => {
    const host = document.createElement('div');
    host.setAttribute('data-isu-' + name, '');
    document.body.append(host);
    initAuto(document);
    initAuto(document);
    expect(host.childElementCount).toBe(1);
    expect(host.firstChild.classList.contains('isu-' + name)).toBe(true);
  },
);

it('preserves native filter fields, action listeners and bubbles criteria', () => {
  document.body.innerHTML = `<div data-isu-filter-toolbar data-options='{"search":false,"filters":[{"key":"unit","label":"Unit"}]}'>
    <input name="unit" value="IT"><a data-action href="/help">Help</a></div>`;
  const field = document.querySelector('input');
  const link = document.querySelector('a');
  const changed = vi.fn();
  document.body.addEventListener('isu:change', changed, { once: true });
  initAuto(document);
  field.value = 'HR';
  field.dispatchEvent(new Event('input'));
  expect(changed.mock.calls[0][0].detail).toEqual({ unit: 'HR' });
  expect(document.querySelector('.isu-filter-toolbar a')).toBe(link);
  expect(document.querySelector('.isu-filter-toolbar input')).toBe(field);
});
