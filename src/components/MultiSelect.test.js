import { describe, expect, it, vi } from 'vitest';
import { ISUMultiSelect } from './MultiSelect.js';

const options = [
  { value: 'submitted', label: 'Başvuru Alındı' },
  { value: 'approved', label: 'Onaylandı' },
  { value: 'rejected', label: 'Reddedildi' },
];

function setup(config = {}) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const instance = new ISUMultiSelect(host, { options, ...config });
  return { host, instance };
}

describe('ISUMultiSelect', () => {
  it('summarises zero, one and multiple selected values', () => {
    const { instance } = setup({ placeholder: 'Tüm Durumlar', summaryLabel: (count) => `${count} durum seçili` });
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
    expect(instance.getValue()).toEqual(['submitted', 'approved', 'rejected']);
    instance.clear();
    expect(instance.getValue()).toEqual([]);
    expect(change.mock.calls.at(-1)[0].detail.values).toEqual([]);
  });

  it('opens, closes on outside click and returns focus on Escape', () => {
    const { host, instance } = setup();
    instance.open();
    expect(instance.trigger.getAttribute('aria-expanded')).toBe('true');
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(instance.panel.hidden).toBe(true);
    instance.open();
    instance.panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(instance.panel.hidden).toBe(true);
    expect(document.activeElement).toBe(instance.trigger);
  });

  it('keeps a native multiple select in sync for form submission', () => {
    const select = document.createElement('select');
    select.multiple = true;
    select.name = 'status';
    select.innerHTML = '<option value="submitted">Başvuru Alındı</option><option value="approved">Onaylandı</option>';
    select.options[0].selected = true;
    document.body.appendChild(select);
    const { instance } = setup({ nativeSelect: select });
    expect(instance.getValue()).toEqual(['submitted']);
    instance.setValue(['approved']);
    expect(Array.from(select.selectedOptions).map((option) => option.value)).toEqual(['approved']);
  });
});
