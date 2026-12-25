import { t } from '../js/config.js';
import { removeChip, toggleChip } from '../js/behaviors/chip.js';

/**
 * @typedef {object} ChipOptions
 * @property {string} [label='']
 * @property {boolean} [selected=false] Initial state of a selectable chip.
 * @property {boolean} [removable=false] Shows a value with a remove button instead of a selectable button.
 * @property {boolean} [disabled=false]
 * @property {string} [removeLabel] Accessible name of the remove button (default: `Remove: <label>`).
 * @property {(selected: boolean) => void} [onChange] Called when the user selects or clears the chip.
 * @property {() => void} [onRemove] Called after the chip is removed from the page.
 */

/**
 * @typedef {object} ChipInstance
 * @property {() => boolean} isSelected
 * @property {(selected: boolean) => void} setSelected Changes the state without calling `onChange`.
 */

/**
 * Small pill: a selectable button (`aria-pressed`), or with `removable` a value with a remove button.
 * @param {ChipOptions} [options]
 * @returns {HTMLElement & ChipInstance}
 */
export function createChip({
  label = '',
  selected = false,
  removable = false,
  disabled = false,
  removeLabel = t('chip.remove', (/** @type {string} */ text) => `Remove: ${text}`, label),
  onChange,
  onRemove,
} = {}) {
  const chip = document.createElement(removable ? 'span' : 'button');
  chip.className = 'isu-chip';
  chip.append(label);

  if (removable) {
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'isu-chip-remove';
    remove.disabled = disabled;
    remove.setAttribute('aria-label', removeLabel);
    remove.textContent = '×';
    remove.addEventListener('click', () => {
      removeChip(chip);
      if (typeof onRemove === 'function') onRemove();
    });
    chip.appendChild(remove);
  } else {
    const button = /** @type {HTMLButtonElement} */ (chip);
    button.type = 'button';
    button.disabled = disabled;
    button.setAttribute('aria-pressed', String(!!selected));
    button.addEventListener('click', () => {
      const pressed = toggleChip(button);
      if (typeof onChange === 'function') onChange(pressed);
    });
  }

  return Object.assign(chip, {
    isSelected: () => chip.getAttribute('aria-pressed') === 'true',
    setSelected: (/** @type {boolean} */ value) => {
      if (!removable) chip.setAttribute('aria-pressed', String(!!value));
    },
  });
}
