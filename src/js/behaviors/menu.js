// Dropdown menu behavior on existing markup (WAI-ARIA menu button pattern).
// Shared by createMenu() and the declarative `data-isu-menu` API, so there is
// one implementation of open/close, focus and keyboard handling.
//
// Markup: root > trigger (`aria-controls` → menu) + `.isu-menu` with
// `[role="menuitem"]` items (buttons or links).

const ITEM_SELECTOR = '[role="menuitem"]';

/**
 * @param {HTMLElement} root
 * @param {{ trigger: HTMLElement, menu: HTMLElement, closeOnSelect?: boolean, onOpenChange?: (open: boolean) => void }} parts
 * @returns {{ open: () => void, close: (options?: { returnFocus?: boolean }) => void, toggle: () => void, isOpen: () => boolean }}
 */
export function wireMenu(root, { trigger, menu, closeOnSelect = true, onOpenChange }) {
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  if (menu.id) trigger.setAttribute('aria-controls', menu.id);
  menu.setAttribute('role', 'menu');

  let isOpen = false;
  let activeIndex = -1;

  const items = () => Array.from(menu.querySelectorAll(ITEM_SELECTOR));
  const isDisabled = (el) => el.disabled || el.getAttribute('aria-disabled') === 'true';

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

  function open() {
    if (isOpen) return;
    isOpen = true;
    menu.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    setActive(firstEnabled(0, 1));
    setTimeout(focusActive, 0);
    document.addEventListener('click', onDocClick, true);
    document.addEventListener('keydown', onDocKey, true);
    if (typeof onOpenChange === 'function') onOpenChange(true);
  }

  function close({ returnFocus = false } = {}) {
    if (!isOpen) return;
    isOpen = false;
    menu.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    setActive(-1);
    document.removeEventListener('click', onDocClick, true);
    document.removeEventListener('keydown', onDocKey, true);
    if (returnFocus && typeof trigger.focus === 'function') trigger.focus();
    if (typeof onOpenChange === 'function') onOpenChange(false);
  }

  function toggle() {
    if (isOpen) close();
    else open();
  }

  function onDocClick(e) {
    if (!root.contains(e.target)) close();
  }

  function onDocKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close({ returnFocus: true }); return; }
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
    if (closeOnSelect && !e.defaultPrevented) close({ returnFocus: true });
  });
  menu.addEventListener('mouseover', (e) => {
    const item = e.target.closest(ITEM_SELECTOR);
    if (item) setActive(items().indexOf(item));
  });

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle();
  });
  trigger.addEventListener('keydown', (e) => {
    if (isOpen) return;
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

  return { open, close, toggle, isOpen: () => isOpen };
}
