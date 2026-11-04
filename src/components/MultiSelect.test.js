import { afterEach, describe, expect, it, vi } from 'vitest';
import { ISUMultiSelect } from './MultiSelect.js';

const options = [
  { value: 'a', label: 'Seçenek A' },
  { value: 'b', label: 'Seçenek B' },
  { value: 'c', label: 'Seçenek C' },
];

function setup(config = {}) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const instance = new ISUMultiSelect(host, { options, ...config });
  return { host, instance };
}

function nativeSelectFixture() {
  const select = document.createElement('select');
  select.id = 'multi-select-demo';
  select.multiple = true;
  select.innerHTML = [
    '<option value="a">Seçenek A</option>',
    '<option value="b">Seçenek B</option>',
    '<option value="c">Seçenek C</option>',
  ].join('');
  document.body.appendChild(select);
  return select;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('ISUMultiSelect', () => {
  it('uses generic chrome defaults and opaque option values', () => {
    const { instance } = setup();
    expect(instance.valueLabel.textContent).toBe('Seçiniz');
    instance.setValue(['a']);
    expect(instance.valueLabel.textContent).toBe('Seçenek A');
    instance.setValue(['a', 'c']);
    expect(instance.valueLabel.textContent).toBe('2 seçenek seçili');
  });

  it('lets the consumer override chrome copy', () => {
    const { instance } = setup({
      placeholder: 'Hepsi',
      summaryLabel: (count) => `${count} kayıt seçili`,
    });
    expect(instance.valueLabel.textContent).toBe('Hepsi');
    instance.setValue(['a', 'c']);
    expect(instance.valueLabel.textContent).toBe('2 kayıt seçili');
  });

  it('supports select all, clear and change details', () => {
    const { host, instance } = setup();
    const change = vi.fn();
    host.addEventListener('change', change);
    instance.selectAll();
    expect(instance.getValue()).toEqual(['a', 'b', 'c']);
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
    expect(document.activeElement).toBe(instance.checkboxByValue.get('a'));
  });

  it('keeps a native multiple select in sync for form submission', () => {
    const select = nativeSelectFixture();
    select.options[0].selected = true;
    const instance = new ISUMultiSelect('#multi-select-demo');
    expect(instance.getValue()).toEqual(['a']);
    instance.setValue(['c']);
    expect(Array.from(select.selectedOptions).map((option) => option.value)).toEqual(['c']);
    instance.clear();
    expect(instance.getValue()).toEqual([]);
    instance.selectAll();
    expect(instance.getValue()).toEqual(['a', 'b', 'c']);
  });

  it('does not bake in business-rule defaults', () => {
    const { instance } = setup();
    expect(instance.getValue()).toEqual([]);
  });

  it('uses defaultSelectedValues only when provided', () => {
    const { instance } = setup({ defaultSelectedValues: ['b'] });
    expect(instance.getValue()).toEqual(['b']);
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
    extra.value = 'd';
    extra.textContent = 'Seçenek D';
    extra.selected = true;
    select.appendChild(extra);
    instance.refreshFromNative();
    expect(instance.getValue()).toContain('d');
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
