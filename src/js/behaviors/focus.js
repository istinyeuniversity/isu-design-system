const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function getFocusable(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
    .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') &&
      (el.offsetParent !== null || el === document.activeElement));
}

export function trapFocus(e, dialog) {
  if (e.key !== 'Tab') return;
  const focusables = getFocusable(dialog);
  if (focusables.length === 0) {
    e.preventDefault();
    dialog.focus();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

// Define an own method even when a host (e.g. Storybook) wraps focus with a prototype setter.
export function forwardFocus(root, focus) {
  Object.defineProperty(root, 'focus', { value: focus, configurable: true, writable: true });
}

const overlayStack = [];
let scrollLockCount = 0;

export function lockScroll() {
  scrollLockCount += 1;
  document.body.classList.add('isu-no-scroll');
}

export function unlockScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.classList.remove('isu-no-scroll');
  }
}

export function pushOverlay(overlay) {
  removeOverlay(overlay);
  overlayStack.push(overlay);
}

export function removeOverlay(overlay) {
  const idx = overlayStack.lastIndexOf(overlay);
  if (idx >= 0) overlayStack.splice(idx, 1);
}

export function isTopOverlay(overlay) {
  return overlayStack.length > 0 && overlayStack[overlayStack.length - 1] === overlay;
}
