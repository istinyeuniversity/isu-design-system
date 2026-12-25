import { afterEach, describe, expect, it, vi } from 'vitest';
import { createChip } from './Chip.js';
import { initAuto } from '../js/auto-init.js';
import { configure, resetConfig } from '../js/config.js';

afterEach(() => {
  document.body.innerHTML = '';
  resetConfig();
});

describe('createChip', () => {
  it('toggles aria-pressed and reports the new state', () => {
    const onChange = vi.fn();
    const chip = createChip({ label: 'Yazılım', onChange });
    document.body.append(chip);
    expect(chip.tagName).toBe('BUTTON');
    expect(chip.isSelected()).toBe(false);
    chip.click();
    expect(chip.getAttribute('aria-pressed')).toBe('true');
    chip.click();
    expect(onChange.mock.calls).toEqual([[true], [false]]);
    chip.setSelected(true);
    expect(chip.isSelected()).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('does not toggle when disabled', () => {
    const onChange = vi.fn();
    const chip = createChip({ label: 'x', disabled: true, onChange });
    document.body.append(chip);
    chip.click();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('removes itself and keeps focus among the remaining chips', () => {
    const onRemove = vi.fn();
    const chips = ['A', 'B', 'C'].map((label) => createChip({ label, removable: true, onRemove }));
    document.body.append(...chips);
    const remove = (chip) => chip.querySelector('.isu-chip-remove');
    remove(chips[1]).focus();
    remove(chips[1]).click();
    expect(document.activeElement).toBe(remove(chips[2]));
    remove(chips[2]).click();
    expect(document.activeElement).toBe(remove(chips[0]));
    remove(chips[0]).click();
    expect(document.querySelector('.isu-chip')).toBeNull();
    expect(onRemove).toHaveBeenCalledTimes(3);
  });

  it('names the remove button after the chip in the configured language', () => {
    const name = () => createChip({ label: 'Ayşe', removable: true }).querySelector('button').getAttribute('aria-label');
    expect(name()).toBe('Remove: Ayşe');
    configure({ locale: 'tr' });
    expect(name()).toBe('Kaldır: Ayşe');
  });
});

describe('chip markup', () => {
  it('data-isu-chip toggles and fires change; a chip without it stays under app control', () => {
    document.body.innerHTML = `
      <button type="button" class="isu-chip" data-isu-chip aria-pressed="false"><b>A</b></button>
      <button type="button" class="isu-chip" aria-pressed="false">B</button>`;
    initAuto(document);
    initAuto(document);
    const onChange = vi.fn();
    document.body.addEventListener('change', onChange, { once: true });
    const [a, b] = document.querySelectorAll('.isu-chip');
    a.querySelector('b').click();
    b.click();
    expect(a.getAttribute('aria-pressed')).toBe('true');
    expect(b.getAttribute('aria-pressed')).toBe('false');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('data-isu-dismiss removes only its chip, also inside an alert', () => {
    document.body.innerHTML = `<div class="isu-alert">
      <span class="isu-chip">A <button type="button" class="isu-chip-remove" data-isu-dismiss aria-label="Kaldır: A">×</button></span>
      <span class="isu-chip">B <button type="button" class="isu-chip-remove" data-isu-dismiss aria-label="Kaldır: B">×</button></span></div>`;
    initAuto(document);
    const first = document.querySelector('.isu-chip-remove');
    first.focus();
    first.click();
    expect(document.querySelectorAll('.isu-chip')).toHaveLength(1);
    expect(document.querySelector('.isu-alert')).not.toBeNull();
    expect(document.activeElement.getAttribute('aria-label')).toBe('Kaldır: B');
  });
});
