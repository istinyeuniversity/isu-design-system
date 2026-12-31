import { afterEach, expect, it } from 'vitest';
import { configure, resetConfig } from '../js/config.js';
import { BulkActions } from './DataTable.stories.js';
import { ActivityFeed } from './Timeline.stories.js';
import { Overview as tableOverview } from './TableOverview.stories.js';
import { Overview as selectionOverview } from './SelectionOverview.stories.js';

afterEach(() => {
  document.body.replaceChildren();
  resetConfig();
});

it('assigns only selected requests across pages and restores focus', () => {
  configure({ locale: 'tr' });
  const table = BulkActions();
  document.body.append(table);
  const [clear, assign] = table.querySelectorAll('[role="group"] button');
  const unit = table.querySelector('[role="group"] select');
  const next = () => Array.from(table.querySelectorAll('.isu-data-table-page-btn')).at(-1).click();
  expect(clear.disabled).toBe(true);
  table.querySelector('tbody input').click();
  next();
  table.querySelector('tbody input').click();
  expect(table.querySelector('[role="status"]').textContent).toContain('2 talep seçili');
  expect(assign.disabled).toBe(true);
  unit.value = 'Bilgi İşlem';
  unit.dispatchEvent(new Event('change'));
  assign.click();
  expect(table.getSelectedRows()).toHaveLength(0);
  expect(document.activeElement).toBe(table.querySelector('thead input'));
  expect(table.querySelector('tbody tr').textContent).toContain('Bilgi İşlem');
  expect(table.querySelector('tbody tr:nth-child(2)').textContent).toContain('Kütüphane');
  next();
  expect(table.querySelector('tbody tr').textContent).toContain('Bilgi İşlem');
  table.querySelector('tbody input').click();
  clear.click();
  expect(clear.disabled).toBe(true);
  expect(document.activeElement).toBe(table.querySelector('thead input'));
});

it('filters localized history without replacing the focused chip', () => {
  configure({ locale: 'en' });
  const card = ActivityFeed();
  document.body.append(card);
  const chip = card.querySelector('[aria-pressed]');
  expect(card.querySelectorAll('time[datetime]')).toHaveLength(3);
  expect(card.querySelector('.isu-timeline-person').textContent).toBe('Performed by Ece Demir');
  chip.focus();
  chip.click();
  expect(document.activeElement).toBe(chip);
  expect(chip.getAttribute('aria-pressed')).toBe('true');
  expect(card.querySelector('[role="status"]').textContent).toBe('Events: 1');
  expect(card.querySelectorAll('time')).toHaveLength(1);
  chip.click();
  expect(card.querySelectorAll('time')).toHaveLength(3);
});

it('compares the four table factories without sharing edits between previews', () => {
  configure({ locale: 'en' });
  const overview = tableOverview();
  document.body.append(overview);
  const cards = overview.querySelectorAll('.isu-card');
  expect(Array.from(cards, card => card.querySelector('h3').textContent))
    .toEqual(['Basic', 'Data Table', 'Editable', 'Hierarchical']);
  const field = cards[2].querySelector('input[type="number"]');
  field.value = '15';
  field.dispatchEvent(new Event('input'));
  expect(cards[0].querySelector('tbody td:last-child').textContent).toBe('8');
  expect(cards[3].querySelectorAll('tbody tr')).toHaveLength(3);
});

it('renders one working choice field per selection example', () => {
  configure({ locale: 'tr' });
  const overview = selectionOverview();
  document.body.append(overview);
  expect(overview.querySelector('h2').textContent).toBe('Listeden kişi seçimi');
  expect(overview.querySelector('select').options).toHaveLength(3);
  expect(overview.querySelector('[role="combobox"]').getAttribute('aria-label')).toBe('Sorumlu');
  expect(overview.querySelector('.isu-multi-select-trigger').getAttribute('aria-label')).toBe('Değerlendiriciler');
  expect(overview.querySelector('.isu-dual-listbox').getValue()).toEqual(['Ada Yılmaz']);
});
