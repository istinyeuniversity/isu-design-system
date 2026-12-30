/**
 * @typedef {object} PopupInstance
 * @property {() => void} open
 * @property {() => void} close
 * @property {() => void} toggle
 * @property {() => boolean} isOpen
 */

export const placements = {
  'bottom-start': 'isu-menu-bottom-start',
  'bottom-end': 'isu-menu-bottom-end',
  'top-start': 'isu-menu-top-start',
  'top-end': 'isu-menu-top-end',
};

import { anchorPanel } from './anchor.js';

let nextId = 0;

// Shared lifecycle for an anchored menu or non-modal dialog. Each supplies
// its own focus strategy and key handling.
export function wirePopup(root, { trigger, panel, role, onOpen, onClose, onKey, onOpenChange }) {
  const dialog = role === 'dialog';
  const keyTarget = dialog ? root : document;
  if (!panel.id) panel.id = `isu-${dialog ? 'popover' : 'menu'}-${++nextId}`;
  trigger.setAttribute('aria-haspopup', role);
  trigger.setAttribute('aria-controls', panel.id);
  trigger.setAttribute('aria-expanded', 'false');
  panel.setAttribute('role', role);
  const isOpen = () => trigger.getAttribute('aria-expanded') === 'true';
  const anchor = anchorPanel(root, panel, () => close({ returnFocus: false }));

  function open() {
    if (isOpen() || trigger.disabled || trigger.getAttribute('aria-disabled') === 'true') return;
    panel.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    document.addEventListener('click', outside, true);
    if (dialog) document.addEventListener('focusin', outside, true);
    keyTarget.addEventListener('keydown', keydown, !dialog);
    onOpen();
    // After onOpen: a popover picks its placement there, and the panel must be shown to be measured.
    anchor.start();
    if (isOpen()) onOpenChange?.(true);
  }

  function close({ returnFocus = dialog } = {}) {
    if (!isOpen()) return;
    anchor.stop();
    panel.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', outside, true);
    document.removeEventListener('focusin', outside, true);
    keyTarget.removeEventListener('keydown', keydown, !dialog);
    onClose();
    if (returnFocus) trigger.focus();
    onOpenChange?.(false);
  }

  function outside(event) {
    if (!root.contains(event.target)) close({ returnFocus: false });
  }

  function keydown(event) {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close({ returnFocus: true });
    } else {
      onKey?.(event);
    }
  }

  function toggle() {
    if (isOpen()) close();
    else open();
  }

  trigger.addEventListener('click', event => {
    event.stopPropagation();
    toggle();
  });
  return { open, close, toggle, isOpen };
}
