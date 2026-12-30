import { createButton } from './Button.js';
import { t } from '../js/config.js';
import { getFocusable, isTopOverlay, pushOverlay, removeOverlay, trapFocus } from '../js/behaviors/focus.js';

let formSequence = 0;
let scrollLockCount = 0;

function lockScroll() {
  scrollLockCount += 1;
  document.body.classList.add('isu-no-scroll');
}

function unlockScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.classList.remove('isu-no-scroll');
  }
}

/**
 * @typedef {object} DrawerOptions
 * @property {string} [title='']
 * @property {boolean | { submitLabel?: string, cancelLabel?: string }} [formActions] Footer for a single form unless footer is supplied.
 * @property {string | Element | (() => Element)} [content=''] Body. String values are inserted as HTML: pass only trusted markup.
 * @property {string | Element | Element[] | null} [footer=null] Footer actions. String values are inserted as HTML: pass only trusted markup.
 * @property {'left' | 'right' | 'top' | 'bottom'} [side='right']
 * @property {'sm' | 'md' | 'lg' | 'xl'} [size='md']
 * @property {boolean} [closable=true] Shows the close button.
 * @property {boolean} [closeOnBackdrop=true]
 * @property {boolean} [closeOnEscape=true]
 * @property {() => void} [onClose]
 */

/**
 * Off-canvas panel (dialog semantics, focus trap, Esc to close). Append the
 * returned root to the document, then call `openDrawer(root)`.
 * @param {DrawerOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createDrawer({
  title = '',
  content = '',
  footer = null,
  formActions = false,
  side = 'right',
  size = 'md',
  closable = true,
  closeOnBackdrop = true,
  closeOnEscape = true,
  onClose,
} = {}) {
  const sideClass = {
    left: 'isu-drawer-left',
    right: 'isu-drawer-right',
    top: 'isu-drawer-top',
    bottom: 'isu-drawer-bottom',
  }[side] || 'isu-drawer-right';

  const sizeClass = {
    sm: 'isu-drawer-sm',
    md: 'isu-drawer-md',
    lg: 'isu-drawer-lg',
    xl: 'isu-drawer-xl',
  }[size] || 'isu-drawer-md';

  const root = document.createElement('div');
  root.className = 'isu-drawer-root';
  root.setAttribute('aria-hidden', 'true');

  const backdrop = document.createElement('div');
  backdrop.className = 'isu-drawer-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  root.appendChild(backdrop);

  const drawer = document.createElement('aside');
  drawer.className = `isu-drawer ${sideClass} ${sizeClass}`;
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.tabIndex = -1;
  root.appendChild(drawer);

  if (title || closable) {
    const header = document.createElement('div');
    header.className = 'isu-drawer-header';

    if (title) {
      const titleId = `isu-drawer-title-${Math.random().toString(36).slice(2, 8)}`;
      const titleEl = document.createElement('h2');
      titleEl.className = 'isu-drawer-title';
      titleEl.id = titleId;
      titleEl.textContent = title;
      header.appendChild(titleEl);
      drawer.setAttribute('aria-labelledby', titleId);
    } else {
      header.appendChild(document.createElement('div'));
    }

    if (closable) {
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'isu-drawer-close';
      closeBtn.setAttribute('aria-label', t('drawer.close', 'Close drawer'));
      closeBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
      closeBtn.addEventListener('click', () => closeDrawer(root));
      header.appendChild(closeBtn);
    }

    drawer.appendChild(header);
  }

  const body = document.createElement('div');
  body.className = 'isu-drawer-body';
  if (typeof content === 'function') body.appendChild(content());
  else if (content instanceof Element) {
    body.appendChild(content);
  } else if (typeof content === 'string') {
    body.innerHTML = content;
  }
  drawer.appendChild(body);

  if (formActions && !footer && body.querySelectorAll('form').length === 1) {
    const form = body.querySelector('form');
    if (!form.id) {
      do { form.id = 'isu-drawer-form-' + ++formSequence; } while (document.getElementById(form.id));
    }
    const labels = typeof formActions === 'object' ? formActions : {};
    const cancel = createButton({
      label: labels.cancelLabel || t('confirm.cancel', 'Vazgeç'),
      variant: 'outline',
      onClick: () => closeDrawer(root),
    });
    const existing = Array.from(form.querySelectorAll('button, input')).filter(el => el.type === 'submit' && el.form === form);
    footer = [cancel];
    if (existing.length <= 1) {
      const submit = existing[0] || createButton({
        type: 'submit', label: labels.submitLabel || t('drawer.save', 'Kaydet'),
      });
      submit.setAttribute('form', form.id);
      footer.push(submit);
    }
  }

  if (footer) {
    const footerEl = document.createElement('div');
    footerEl.className = 'isu-drawer-footer';
    if (footer instanceof Element) {
      footerEl.appendChild(footer);
    } else if (Array.isArray(footer)) {
      footer.forEach((n) => n instanceof Element && footerEl.appendChild(n));
    } else if (typeof footer === 'string') {
      footerEl.innerHTML = footer;
    }
    drawer.appendChild(footerEl);
  }

  root.__isuDrawer = { closeOnBackdrop, closeOnEscape, onClose };

  backdrop.addEventListener('click', () => {
    if (root.__isuDrawer.closeOnBackdrop) closeDrawer(root);
  });

  return root;
}

/**
 * Opens a drawer created by `createDrawer` (appends it to `document.body` if detached) and moves focus into it.
 * @param {Element} root
 * @returns {Element | undefined}
 */
export function openDrawer(root) {
  if (!root || !(root instanceof Element)) return;
  if (root.__isuKeyHandler || root.__isuClosing) return root;
  if (!root.isConnected) document.body.appendChild(root);

  const cfg = root.__isuDrawer || {};
  root.__isuPrevFocus = document.activeElement;

  root.inert = false;
  root.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {
    if (root.__isuKeyHandler) root.classList.add('is-open');
  });

  lockScroll();

  const drawer = root.querySelector('.isu-drawer');
  const focusables = getFocusable(drawer);
  (focusables[0] || drawer).focus({ preventScroll: true });

  const keyHandler = (e) => {
    if (e.defaultPrevented || !isTopOverlay(root)) return;
    if (e.key === 'Escape' && cfg.closeOnEscape !== false) {
      e.preventDefault();
      e.stopPropagation();
      closeDrawer(root);
    } else if (e.key === 'Tab') {
      trapFocus(e, drawer);
    }
  };
  root.__isuKeyHandler = keyHandler;
  document.addEventListener('keydown', keyHandler);
  pushOverlay(root);

  return root;
}

/**
 * Closes a drawer: removes it from the DOM after the transition, restores focus
 * to the element that opened it, then calls `onClose`.
 * @param {Element} root
 * @returns {void}
 */
export function closeDrawer(root) {
  if (!root || !(root instanceof Element)) return;
  if (root.__isuClosing) return;
  root.__isuClosing = true;
  const cfg = root.__isuDrawer || {};

  root.classList.remove('is-open');
  root.inert = true;
  root.setAttribute('aria-hidden', 'true');

  if (root.__isuKeyHandler) {
    document.removeEventListener('keydown', root.__isuKeyHandler);
    root.__isuKeyHandler = null;
  }

  unlockScroll();
  removeOverlay(root);

  const prev = root.__isuPrevFocus;
  const transitionMs = 260;
  setTimeout(() => {
    root.__isuClosing = false;
    if (root.parentNode) root.parentNode.removeChild(root);
    if (prev && typeof prev.focus === 'function') {
      prev.focus({ preventScroll: true });
    }
    if (typeof cfg.onClose === 'function') cfg.onClose();
  }, transitionMs);
}
