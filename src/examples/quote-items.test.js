import { afterEach, expect, it, vi } from 'vitest';
import { MailItems, QuoteItems } from '../components/EditableTable.stories.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

it('preserves source expansion across pages, saves nullable VAT and retries a failed quote', async () => {
  vi.useFakeTimers();
  const el = QuoteItems();
  document.body.append(el);
  expect(el.getRows()).toHaveLength(60);
  expect(el.querySelectorAll('th')).toHaveLength(10);
  const cell = i => el.querySelector('tbody tr').cells[i];
  cell(0).querySelector('button').click();
  expect(cell(0).querySelector('input')).toBeNull();
  el.setPage(2);
  el.setPage(1);
  expect(cell(0).querySelector('button').getAttribute('aria-expanded')).toBe('true');
  expect(cell(9).textContent).toBe('%20');
  expect(cell(5).textContent).toBe('1.250,50');
  for (const [raw, expected] of [['true', true], ['false', false], ['', null]]) {
    cell(8).click();
    const select = cell(8).querySelector('select');
    select.value = raw;
    select.dispatchEvent(new Event('change'));
    select.blur();
    expect(el.getRows()[0].vat_included).toBe(expected);
  }
  el.querySelector('input[type=checkbox]').click();
  const first = el.saveAsync();
  await vi.runAllTimersAsync();
  expect(await first).toBe(false);
  expect(el.isDirty()).toBe(true);
  const retry = el.saveAsync();
  await vi.runAllTimersAsync();
  expect(await retry).toBe(true);
  expect(el.isDirty()).toBe(false);
  el.destroy();
});

it('keeps the mail view inspectable with no editing controls', () => {
  const el = MailItems();
  el.querySelector('tbody button').click();
  expect(el.querySelector('tbody p').hidden).toBe(false);
  expect(el.querySelector('tbody input, .isu-editable-table-actions button')).toBeNull();
  el.destroy();
});
