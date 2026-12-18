import { createButton } from './Button.js';
import { t } from '../js/config.js';
import { wirePopover } from '../js/behaviors/popover.js';

/**
 * @typedef {object} PopoverOptions
 * @property {string | HTMLButtonElement} [trigger] Label or existing button.
 * @property {string | Element} [content] Plain text or a live element with its event listeners.
 * @property {keyof typeof import('../js/behaviors/popup.js').placements} [placement='bottom-start']
 * @property {string} [ariaLabel] Accessible name of the dialog. Defaults to the trigger label.
 * @property {(open: boolean) => void} [onOpenChange]
 */

/**
 * Non-modal dialog anchored to a button.
 * @param {PopoverOptions} [options]
 * @returns {HTMLDivElement & import('../js/behaviors/popup.js').PopupInstance}
 */
export function createPopover({
  trigger = t('popover.label', 'Details'),
  content = '',
  placement = 'bottom-start',
  ariaLabel,
  onOpenChange,
} = {}) {
  const root = document.createElement('div');
  const button = typeof trigger === 'string' ? createButton({ label: trigger, variant: 'outline' }) : trigger;
  const panel = document.createElement('div');
  if (ariaLabel) panel.setAttribute('aria-label', ariaLabel);
  const body = document.createElement('div');
  body.className = 'p-2';
  body.append(content);
  panel.appendChild(body);
  root.append(button, panel);
  return wirePopover(root, { trigger: button, panel, placement, onOpenChange });
}
