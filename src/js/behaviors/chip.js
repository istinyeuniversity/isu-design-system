// Chip behavior shared by createChip and the `data-isu-chip` / `data-isu-dismiss` markup.

/**
 * Flips the pressed state of a chip button and fires a bubbling `change` event on it.
 * @param {Element} chip
 * @returns {boolean} The new state.
 */
export function toggleChip(chip) {
  const selected = chip.getAttribute('aria-pressed') !== 'true';
  chip.setAttribute('aria-pressed', String(selected));
  chip.dispatchEvent(new Event('change', { bubbles: true }));
  return selected;
}

/**
 * Removes a chip. If focus was inside it, focus moves to the remove button of
 * the next (or else previous) chip beside it, so keyboard users keep their place.
 * @param {Element} chip
 */
export function removeChip(chip) {
  let target = null;
  if (chip.contains(document.activeElement) && chip.parentElement) {
    const buttons = /** @type {HTMLElement[]} */ (
      [...chip.parentElement.querySelectorAll('.isu-chip-remove:not(:disabled)')]);
    const index = buttons.findIndex((button) => chip.contains(button));
    target = buttons[index + 1] || buttons[index - 1] || null;
  }
  chip.remove();
  if (target) target.focus();
}
