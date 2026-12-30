import { wirePopup } from './popup.js';

// Dropdown menu behavior on existing markup (WAI-ARIA menu button pattern).
// Shared by createMenu() and the declarative `data-isu-menu` API, so there is
// one implementation of open/close, focus and keyboard handling.
//
// Markup: root > trigger (`aria-controls` → menu) + `.isu-menu` with
// `[role="menuitem"]` items (buttons or links).

const ITEM_SELECTOR = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]';

/**
 * @param {HTMLElement} root
 * @param {{ trigger: HTMLElement, menu: HTMLElement, closeOnSelect?: boolean, onOpenChange?: (open: boolean) => void }} parts
 * @returns {{ open: () => void, close: (options?: { returnFocus?: boolean }) => void, toggle: () => void, isOpen: () => boolean }}
 */
export function wireMenu(root, { trigger, menu, closeOnSelect = true, onOpenChange }) {
  let activeIndex = -1;

  const items = () => Array.from(menu.querySelectorAll(ITEM_SELECTOR));
  const isDisabled = (el) => el.closest('[hidden], [aria-hidden=true]') || el.disabled || el.getAttribute('aria-disabled') === 'true';

  items().forEach((el) => el.setAttribute('tabindex', '-1'));

  function setActive(idx) {
    activeIndex = idx;
    items().forEach((el, i) => {
      if (i === idx) el.setAttribute('data-active', 'true');
      else el.removeAttribute('data-active');
    });
  }

  function focusActive() {
    const el = items()[activeIndex];
    if (el) el.focus();
  }

  function firstEnabled(start = 0, dir = 1) {
    const list = items();
    const n = list.length;
    for (let i = 0; i < n; i++) {
      const idx = ((start + dir * i) % n + n) % n;
      if (!isDisabled(list[idx])) return idx;
    }
    return -1;
  }

  const api = wirePopup(root, {
    trigger, panel: menu, role: 'menu', onOpenChange, onKey: onDocKey,
    onOpen() {
      setActive(firstEnabled());
      setTimeout(focusActive, 0);
    },
    onClose() { setActive(-1); },
  });
  const { open, close, isOpen } = api;

  function onDocKey(e) {
    if (e.key === 'Tab') { close(); return; }
    const last = items().length - 1;
    const moves = {
      ArrowDown: () => firstEnabled(activeIndex + 1, 1),
      ArrowUp: () => firstEnabled(activeIndex - 1, -1),
      Home: () => firstEnabled(0, 1),
      End: () => firstEnabled(last, -1),
    };
    if (moves[e.key]) {
      e.preventDefault();
      setActive(moves[e.key]());
      focusActive();
    }
  }

  menu.addEventListener('click', (e) => {
    const item = e.target.closest(ITEM_SELECTOR);
    if (!item || !menu.contains(item) || isDisabled(item)) return;
    if (!e.defaultPrevented && item.matches('[role="menuitemradio"]')) {
      const group = item.closest('[role="group"]') || menu;
      group.querySelectorAll('[role="menuitemradio"]').forEach(option => {
        option.setAttribute('aria-checked', String(option === item));
      });
    }
    if (closeOnSelect && !e.defaultPrevented) close({ returnFocus: true });
  });
  menu.addEventListener('mouseover', (e) => {
    const item = e.target.closest(ITEM_SELECTOR);
    if (item && !isDisabled(item)) setActive(items().indexOf(item));
  });

  trigger.addEventListener('keydown', (e) => {
    if (isOpen()) return;
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      open();
      setActive(firstEnabled(items().length - 1, -1));
      focusActive();
    }
  });

  return api;
}
