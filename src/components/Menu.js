import { t } from '../js/config.js';
import { wireMenu } from '../js/behaviors/menu.js';
let uidCounter = 0;
const uid = () => `isu-menu-${++uidCounter}`;

/**
 * @typedef {object} MenuItem
 * @property {string} [label]
 * @property {'label'} [type] `label` renders a non-interactive group heading.
 * @property {boolean} [divider] Renders a separator; other fields are ignored.
 * @property {string | Element} [icon] String values are inserted as HTML: pass only trusted markup.
 * @property {string} [shortcut] Shortcut hint shown on the right.
 * @property {boolean} [danger] Destructive styling.
 * @property {boolean} [disabled]
 * @property {(event: Event) => void} [onClick]
 */

/**
 * @typedef {object} MenuOptions
 * @property {Element | string | { label?: string }} [trigger] A trigger Element, or a label for the default outline button.
 * @property {MenuItem[]} [items=[]]
 * @property {'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'} [placement='bottom-start']
 * @property {string} [ariaLabel='Menu']
 * @property {boolean} [closeOnSelect=true]
 * @property {(open: boolean) => void} [onOpenChange]
 */

/**
 * @typedef {object} MenuInstance
 * @property {() => void} open
 * @property {() => void} close
 * @property {() => void} toggle
 * @property {() => boolean} isOpen
 */

/**
 * Dropdown action menu (WAI-ARIA menu button: Arrow keys, Home/End, Esc).
 * @param {MenuOptions} [options]
 * @returns {HTMLDivElement & MenuInstance}
 */
export function createMenu({
  trigger,
  items = [],
  placement = 'bottom-start',
  ariaLabel = t('menu.label', 'Menu'),
  closeOnSelect = true,
  onOpenChange,
} = {}) {
  const root = document.createElement('div');
  root.className = 'isu-menu-root';

  const triggerEl = trigger instanceof Element ? trigger : buildDefaultTrigger(trigger);
  const menuId = uid();

  const placementClass = {
    'bottom-start': 'isu-menu-bottom-start',
    'bottom-end': 'isu-menu-bottom-end',
    'top-start': 'isu-menu-top-start',
    'top-end': 'isu-menu-top-end',
  }[placement] || 'isu-menu-bottom-start';

  const menu = document.createElement('div');
  menu.className = ['isu-menu', placementClass].join(' ');
  menu.id = menuId;
  menu.setAttribute('aria-label', ariaLabel);

  items.forEach((item, idx) => {
    if (item.divider) {
      const hr = document.createElement('hr');
      hr.className = 'isu-menu-divider';
      hr.setAttribute('role', 'separator');
      menu.appendChild(hr);
      return;
    }
    if (item.label && item.type === 'label') {
      const label = document.createElement('div');
      label.className = 'isu-menu-label';
      label.textContent = item.label;
      menu.appendChild(label);
      return;
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = ['isu-menu-item', item.danger ? 'isu-menu-item-danger' : ''].filter(Boolean).join(' ');
    btn.setAttribute('role', 'menuitem');
    if (item.disabled) btn.disabled = true;

    if (item.icon) {
      const iconWrap = document.createElement('span');
      iconWrap.className = 'isu-menu-item-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      if (item.icon instanceof Element) iconWrap.appendChild(item.icon.cloneNode(true));
      else iconWrap.innerHTML = item.icon;
      btn.appendChild(iconWrap);
    }

    const labelEl = document.createElement('span');
    labelEl.className = 'isu-menu-item-label';
    labelEl.textContent = item.label || '';
    btn.appendChild(labelEl);

    if (item.shortcut) {
      const sc = document.createElement('span');
      sc.className = 'isu-menu-item-shortcut';
      sc.textContent = item.shortcut;
      btn.appendChild(sc);
    }

    if (typeof item.onClick === 'function') btn.addEventListener('click', (e) => item.onClick(e));
    menu.appendChild(btn);
  });

  root.appendChild(triggerEl);
  root.appendChild(menu);

  const { open, close, toggle, isOpen } = wireMenu(root, { trigger: triggerEl, menu, closeOnSelect, onOpenChange });

  root.open = open;
  root.close = close;
  root.toggle = toggle;
  root.isOpen = isOpen;

  return root;
}

function buildDefaultTrigger(config) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'isu-button isu-button-md isu-button-outline';
  btn.textContent = typeof config === 'string' ? config : (config && config.label) || 'Menu';
  return btn;
}
