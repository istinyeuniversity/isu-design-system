import { afterEach, describe, expect, it, vi } from 'vitest';
import { ISUMultiSelect } from './MultiSelect.js';

const options = [
  { value: 'submitted', label: 'Başvuru Alındı' },
  { value: 'hr_review', label: 'İK Sonlandırma Aşamasında' },
  { value: 'approved', label: 'Onaylandı' },
];

function setup(config = {}) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const instance = new ISUMultiSelect(host, { options, ...config });
  return { host, instance };
}

function nativeSelectFixture() {
  const select = document.createElement('select');
  select.id = 'status-filter';
  select.multiple = true;
  select.innerHTML = [
    '<option value="submitted">Başvuru Alındı</option>',
    '<option value="hr_review">İK Sonlandırma Aşamasında</option>',
    '<option value="approved">Onaylandı</option>',
  ].join('');
  document.body.appendChild(select);
  return select;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('ISUMultiSelect', () => {
  it('summarises zero, one and multiple selected values', () => {
    const { instance } = setup({
      placeholder: 'Tüm Durumlar',
      summaryLabel: (count) => `${count} durum seçili`,
    });
    expect(instance.valueLabel.textContent).toBe('Tüm Durumlar');
    instance.setValue(['submitted']);
    expect(instance.valueLabel.textContent).toBe('Başvuru Alındı');
    instance.setValue(['submitted', 'approved']);
    expect(instance.valueLabel.textContent).toBe('2 durum seçili');
  });

  it('supports select all, clear and change details', () => {
    const { host, instance } = setup();
    const change = vi.fn();
    host.addEventListener('change', change);
    instance.selectAll();
    expect(instance.getValue()).toEqual(['submitted', 'hr_review', 'approved']);
    instance.clear();
    expect(instance.getValue()).toEqual([]);
    expect(change.mock.calls.at(-1)[0].detail.values).toEqual([]);
  });

  it('toggles the select-all checkbox', () => {
    const { instance } = setup();
    instance.selectAllCheckbox.checked = true;
    instance.selectAllCheckbox.dispatchEvent(new Event('change'));
    expect(instance.getValue()).toHaveLength(3);
    instance.selectAllCheckbox.checked = false;
    instance.selectAllCheckbox.dispatchEvent(new Event('change'));
    expect(instance.getValue()).toEqual([]);
  });

  it('opens, closes on outside click and returns focus on Escape', () => {
    const { instance } = setup();
    instance.open();
    expect(instance.trigger.getAttribute('aria-expanded')).toBe('true');
    expect(instance.element.classList.contains('is-open')).toBe(true);
    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    expect(instance.panel.hidden).toBe(true);
    instance.open();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(instance.panel.hidden).toBe(true);
    expect(document.activeElement).toBe(instance.trigger);
  });

  it('moves focus with arrow keys inside the panel', () => {
    const { instance } = setup();
    instance.open();
    instance.selectAllCheckbox.focus();
    instance.panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(instance.checkboxByValue.get('submitted'));
  });

  it('keeps a native multiple select in sync for form submission', () => {
    const select = nativeSelectFixture();
    select.options[0].selected = true;
    const instance = new ISUMultiSelect('#status-filter', {
      placeholder: 'Tüm Durumlar',
      summaryLabel: (count) => `${count} durum seçili`,
      selectAllLabel: 'Tüm Durumlar',
      clearLabel: 'Temizle',
    });
    expect(instance.getValue()).toEqual(['submitted']);
    instance.setValue(['approved']);
    expect(Array.from(select.selectedOptions).map((option) => option.value)).toEqual(['approved']);
    instance.clear();
    expect(instance.getValue()).toEqual([]);
    instance.selectAll();
    expect(instance.getValue()).toEqual(['submitted', 'hr_review', 'approved']);
  });

  it('does not bake in business-rule defaults', () => {
    const { instance } = setup();
    expect(instance.getValue()).toEqual([]);
  });

  it('uses defaultSelectedValues only when provided', () => {
    const { instance } = setup({ defaultSelectedValues: ['hr_review'] });
    expect(instance.getValue()).toEqual(['hr_review']);
  });

  it('applies disabled and error states', () => {
    const { instance } = setup({ disabled: true, error: true });
    expect(instance.element.classList.contains('is-disabled')).toBe(true);
    expect(instance.element.classList.contains('is-error')).toBe(true);
    expect(instance.trigger.disabled).toBe(true);
    instance.open();
    expect(instance.isOpen).toBe(false);
  });

  it('rebuilds options after the native select list changes', () => {
    const select = nativeSelectFixture();
    const instance = new ISUMultiSelect(select);
    const extra = document.createElement('option');
    extra.value = 'closed';
    extra.textContent = 'Kapandı';
    extra.selected = true;
    select.appendChild(extra);
    instance.refreshFromNative();
    expect(instance.getValue()).toContain('closed');
  });

  it('lets two instances coexist without sharing open state', () => {
    const first = setup();
    const second = setup();
    first.instance.open();
    second.instance.open();
    expect(first.instance.isOpen).toBe(true);
    expect(second.instance.isOpen).toBe(true);
    first.instance.close();
    expect(second.instance.isOpen).toBe(true);
  });
});
