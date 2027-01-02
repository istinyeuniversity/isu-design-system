import { createTreeTable } from '../components/TreeTable.js';
import { createEditableTable } from '../components/EditableTable.js';
import { createDualListbox } from '../components/DualListbox.js';
import { createFilterToolbar } from '../components/FilterToolbar.js';
import { createNotificationMenu } from '../components/NotificationMenu.js';
import { createCombobox } from '../components/Combobox.js';
import { createDrawer, openDrawer, closeDrawer } from '../components/Drawer.js';
import { createAccordion } from '../components/Accordion.js';
import { createModal, openModal, closeModal } from '../components/Modal.js';
import { createTabs } from '../components/Tabs.js';
import { attachTooltip } from '../components/Tooltip.js';
import { createSwitch } from '../components/Switch.js';
import { createMultiSelect } from '../components/MultiSelect.js';
import { parseIsoDate, toIsoDate } from './dates.js';
import { createDatePicker, createDateRangePicker } from '../components/DatePicker.js';
import { createCopyLink } from '../components/CopyLink.js';
import { removeChip, toggleChip } from './behaviors/chip.js';
import { wirePopover } from './behaviors/popover.js';
import { wireMenu } from './behaviors/menu.js';
import { enhanceSidebarInteractions } from './behaviors/sidebar.js';
import { getTheme, getThemePreference, onThemeChange, setTheme, toggleTheme } from './theme.js';

const INIT_FLAG = 'isuInitialized';

function truthy(val) {
  if (val == null) return false;
  const v = String(val).trim().toLowerCase();
  return v === '' || v === 'true' || v === '1' || v === 'yes';
}

function falsy(val) {
  if (val == null) return false;
  const v = String(val).trim().toLowerCase();
  return v === 'false' || v === '0' || v === 'no';
}

function boolAttr(el, name, fallback) {
  if (!el.hasAttribute(name)) return fallback;
  const raw = el.getAttribute(name);
  if (raw == null || raw === '') return true;
  if (falsy(raw)) return false;
  return truthy(raw) ? true : fallback;
}

function parseJsonAttribute(el, name, fallback) {
  const value = el.getAttribute(name);
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return parsed == null ? fallback : parsed;
  } catch (_) {
    return fallback;
  }
}

function markInit(el) {
  el.dataset[INIT_FLAG] = '1';
}

function isInit(el) {
  return el.dataset[INIT_FLAG] === '1';
}

function resolveTarget(trigger, attr) {
  const sel = trigger.getAttribute(attr);
  if (!sel) return null;
  try {
    return document.querySelector(sel);
  } catch (_) {
    return null;
  }
}

function readTemplateContent(tpl) {
  if (!tpl) return '';
  if (tpl.tagName === 'TEMPLATE') {
    const holder = document.createElement('div');
    holder.appendChild(tpl.content.cloneNode(true));
    return holder.innerHTML;
  }
  return tpl.innerHTML;
}

function initDrawers(root) {
  const triggers = root.querySelectorAll('[data-isu-drawer-target]');
  triggers.forEach((trigger) => {
    if (isInit(trigger)) return;
    markInit(trigger);

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const tpl = resolveTarget(trigger, 'data-isu-drawer-target');
      if (!tpl) return;

      const drawer = createDrawer({
        title: tpl.getAttribute('data-title') || trigger.getAttribute('data-title') || '',
        content: readTemplateContent(tpl),
        formActions: boolAttr(tpl, 'data-form-actions', false) && {
          submitLabel: tpl.getAttribute('data-submit-label'),
          cancelLabel: tpl.getAttribute('data-cancel-label'),
        },
        side: tpl.getAttribute('data-side') || trigger.getAttribute('data-side') || 'right',
        size: tpl.getAttribute('data-size') || trigger.getAttribute('data-size') || 'md',
        closable: boolAttr(tpl, 'data-closable', true),
        closeOnBackdrop: boolAttr(tpl, 'data-close-on-backdrop', true),
        closeOnEscape: boolAttr(tpl, 'data-close-on-escape', true),
      });
      initAuto(drawer);
      openDrawer(drawer);
    });
  });
}

function initModals(root) {
  const triggers = root.querySelectorAll('[data-isu-modal-target]');
  triggers.forEach((trigger) => {
    if (isInit(trigger)) return;
    markInit(trigger);

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const tpl = resolveTarget(trigger, 'data-isu-modal-target');
      if (!tpl) return;

      const modal = createModal({
        title: tpl.getAttribute('data-title') || trigger.getAttribute('data-title') || '',
        description: tpl.getAttribute('data-description') || '',
        content: readTemplateContent(tpl),
        size: tpl.getAttribute('data-size') || trigger.getAttribute('data-size') || 'md',
        closable: boolAttr(tpl, 'data-closable', true),
        closeOnBackdrop: boolAttr(tpl, 'data-close-on-backdrop', true),
        closeOnEscape: boolAttr(tpl, 'data-close-on-escape', true),
      });
      initAuto(modal);
      openModal(modal);
    });
  });
}

function initAccordions(root) {
  const roots = root.querySelectorAll('[data-isu-accordion]');
  roots.forEach((el) => {
    if (isInit(el)) return;
    markInit(el);

    const type = el.getAttribute('data-type') === 'multiple' ? 'multiple' : 'single';
    const collapsible = boolAttr(el, 'data-collapsible', true);
    const ghost = boolAttr(el, 'data-ghost', false);
    const headingLevel = Number(el.getAttribute('data-heading-level')) || 3;
    const ariaLabel = el.getAttribute('aria-label') || 'Accordion';

    const itemEls = Array.from(el.querySelectorAll(':scope > [data-isu-accordion-item]'));
    const defaults = [];
    const items = itemEls.map((itemEl, idx) => {
      const value = itemEl.getAttribute('data-value') || String(idx);
      const titleEl = itemEl.querySelector(':scope > [data-isu-accordion-title]');
      const bodyEl = itemEl.querySelector(':scope > [data-isu-accordion-body]');
      const title = titleEl ? titleEl.innerHTML.trim() : '';
      const content = bodyEl ? bodyEl.innerHTML : '';
      const disabled = boolAttr(itemEl, 'data-disabled', false);
      if (itemEl.hasAttribute('data-default-open')) defaults.push(value);
      return { value, title, content, disabled };
    });

    const defaultValue = type === 'multiple' ? defaults : defaults[0];

    const built = createAccordion({
      items,
      type,
      defaultValue,
      collapsible,
      ghost,
      headingLevel,
      ariaLabel,
    });

    if (el.className) built.className = `${built.className} ${el.className}`.trim();
    if (el.id) built.id = el.id;
    markInit(built);
    el.replaceWith(built);
  });
}

function initTabs(root) {
  const roots = root.querySelectorAll('[data-isu-tabs]');
  roots.forEach((el) => {
    if (isInit(el)) return;
    markInit(el);

    const orientation = el.getAttribute('data-orientation') === 'vertical' ? 'vertical' : 'horizontal';
    const variant = el.getAttribute('data-variant') === 'pills' ? 'pills' : 'line';
    const size = el.getAttribute('data-size') || 'md';
    const ariaLabel = el.getAttribute('aria-label') || 'Tabs';
    const defaultValue = el.getAttribute('data-default-value') || undefined;

    const tabEls = Array.from(el.querySelectorAll(':scope > [data-isu-tab]'));
    const tabs = tabEls.map((tabEl, idx) => {
      const value = tabEl.getAttribute('data-value') || String(idx);
      const label = tabEl.getAttribute('data-label') || `Tab ${idx + 1}`;
      const disabled = boolAttr(tabEl, 'data-disabled', false);
      const icon = tabEl.getAttribute('data-icon') || null;
      return { value, label, disabled, icon, content: tabEl.innerHTML };
    });

    const built = createTabs({
      tabs,
      defaultValue,
      orientation,
      variant,
      size,
      ariaLabel,
    });

    if (el.className) built.className = `${built.className} ${el.className}`.trim();
    if (el.id) built.id = el.id;
    markInit(built);
    el.replaceWith(built);
  });
}

function initTooltips(root) {
  const els = root.querySelectorAll('[data-isu-tooltip]');
  els.forEach((el) => {
    if (isInit(el)) return;
    markInit(el);

    const text = el.getAttribute('data-isu-tooltip') || '';
    const placement = el.getAttribute('data-placement') || 'top';
    if (text) attachTooltip(el, text, placement);
  });
}

function initSwitches(root) {
  const els = root.querySelectorAll('[data-isu-switch]');
  els.forEach((el) => {
    if (isInit(el)) return;
    markInit(el);

    const label = el.getAttribute('data-label') || el.textContent.trim();
    const description = el.getAttribute('data-description') || '';
    const checked = boolAttr(el, 'data-checked', false);
    const disabled = boolAttr(el, 'data-disabled', false);
    const size = el.getAttribute('data-size') || 'md';
    const name = el.getAttribute('data-name') || '';
    const value = el.getAttribute('data-value') || '';
    const id = el.getAttribute('data-id') || el.id || undefined;

    const built = createSwitch({ label, description, checked, disabled, size, name, value, id });
    if (el.className) built.className = `${built.className} ${el.className}`.trim();
    markInit(built);
    el.replaceWith(built);
  });
}

function initMultiSelects(root) {
  const els = root.querySelectorAll(
    'select[data-isu-multi-select], select[data-isu-filter-select], [data-isu-multi-select]:not(select), [data-isu-filter-select]:not(select), .isu-multi-select[data-options], .isu-filter-select[data-options]'
  );
  els.forEach((el) => {
    if (isInit(el)) return;
    if (el.tagName === 'SELECT' && el.parentElement?.classList.contains('isu-multi-select') && isInit(el.parentElement)) return;
    const options = parseJsonAttribute(el, 'data-options', undefined);
    const selectedValues = parseJsonAttribute(el, 'data-selected-values', undefined);
    const instance = createMultiSelect(el, {
      size: el.dataset.size,
      options,
      selectedValues,
      searchable: boolAttr(el, 'data-searchable', false),
    });
    instance.element._isuMultiSelect = instance;
    markInit(instance.element);
    if (el !== instance.element) markInit(el);
  });
}

// <div class="isu-menu-root" data-isu-menu>
//   <button class="isu-button isu-button-outline">İşlemler</button>
//   <div class="isu-menu isu-menu-bottom-start">
//     <a role="menuitem" class="isu-menu-item" href="/edit">Düzenle</a>
//     <button role="menuitem" class="isu-menu-item isu-menu-item-danger" hx-delete="/x">Sil</button>
//   </div>
// </div>
// The items stay the app's own elements (links, form buttons, hx-* attributes).
function initMenus(root) {
  root.querySelectorAll('[data-isu-menu]').forEach((el) => {
    if (isInit(el)) return;
    const menu = el.querySelector('.isu-menu');
    const trigger = Array.from(el.children).find((child) => child !== menu);
    if (!menu || !trigger) return;
    markInit(el);
    menu.querySelectorAll('.isu-menu-item:not([role])').forEach((item) => item.setAttribute('role', 'menuitem'));
    el._isuMenu = wireMenu(el, {
      trigger,
      menu,
      closeOnSelect: boolAttr(el, 'data-close-on-select', true),
    });
  });
}

function initPopovers(root) {
  root.querySelectorAll('[data-isu-popover]').forEach(el => {
    if (isInit(el)) return;
    const [trigger, panel] = el.children;
    if (!trigger?.matches('button') || !panel) return;
    markInit(el);
    wirePopover(el, { trigger, panel, placement: el.dataset.placement });
  });
}

// <aside class="isu-sidebar" data-isu-sidebar> … `.isu-sidebar-group` items open and close.
function initSidebars(root) {
  root.querySelectorAll('[data-isu-sidebar]').forEach((el) => {
    if (isInit(el)) return;
    markInit(el);
    enhanceSidebarInteractions(el);
  });
}

// <input data-isu-date-picker name="birth_date" value="2026-12-01" min="2026-01-01">
// becomes the ISU calendar. The original input stays in the form as a hidden
// field and submits the date as YYYY-MM-DD (like a native date input), and
// fires `change` when the date changes.
function initDatePickers(root) {
  root.querySelectorAll('[data-isu-date-range-picker]').forEach(host => {
    if (isInit(host)) return;
    const [start, end] = host.querySelectorAll('input[type="date"]');
    if (!start || !end) return;
    const picker = createDateRangePicker({
      size: host.dataset.size,
      inputs: [start, end],
      value: start.value && end.value ? { start: start.value, end: end.value } : null,
      min: start.min || undefined,
      max: end.max || undefined,
      required: start.required || end.required,
      disabled: start.disabled || end.disabled,
      ariaLabel: host.getAttribute('aria-label') || undefined,
      locale: host.dataset.locale,
      showPresets: boolAttr(host, 'data-show-presets', true),
    });
    host.append(picker);
    markInit(host);
  });

  root.querySelectorAll('input[data-isu-date-picker]').forEach((input) => {
    if (isInit(input)) return;
    markInit(input);
    const picker = createDatePicker({
      size: input.dataset.size,
      value: parseIsoDate(input.value),
      min: parseIsoDate(input.getAttribute('min')) || undefined,
      max: parseIsoDate(input.getAttribute('max')) || undefined,
      locale: input.getAttribute('data-locale') || undefined,
      placeholder: input.getAttribute('placeholder') || undefined,
      required: input.required,
      disabled: input.disabled,
      id: input.id || undefined,
      ariaLabel: input.getAttribute('aria-label') || undefined,
      onChange: (date) => {
        input.value = toIsoDate(date);
        input.dispatchEvent(new Event('change', { bubbles: true }));
      },
    });
    if (input.id) input.removeAttribute('id');
    input.type = 'hidden';
    input.removeAttribute('data-isu-date-picker');
    markInit(picker);
    input.before(picker);
    picker.appendChild(input);
  });
}

// <div data-isu-copy-link data-url="https://…" data-label="Davet bağlantısı"></div>
function initCopyLinks(root) {
  root.querySelectorAll('[data-isu-copy-link]').forEach((el) => {
    if (isInit(el)) return;
    markInit(el);
    const built = createCopyLink({
      size: el.dataset.size,
      url: el.getAttribute('data-url') || el.getAttribute('data-isu-copy-link') || '',
      label: el.getAttribute('data-label') || '',
      description: el.getAttribute('data-description') || '',
      showOpen: boolAttr(el, 'data-show-open', false),
    });
    markInit(built);
    el.replaceWith(built);
  });
}

// Click actions that need no per-element setup; one listener on the document.
//   data-isu-dismiss       removes the closest alert / banner / toast / chip
//   data-isu-chip          selects or clears a chip (aria-pressed), fires `change`
//   data-isu-close         closes the modal or drawer it is inside
//   data-isu-nav-toggle    opens/closes the element named in aria-controls
//                          (navbar mobile menu) and updates aria-expanded
//   data-isu-theme-toggle  switches the whole app between light and dark
//   data-isu-theme-set     switches to its value: light, dark or system
const DISMISSABLE = '.isu-alert, .isu-banner, .isu-toast-item, .isu-toast, .isu-chip';

function onDelegatedClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const dismiss = target.closest('[data-isu-dismiss]');
  if (dismiss) {
    const selector = dismiss.getAttribute('data-isu-dismiss');
    const box = selector ? dismiss.closest(selector) : dismiss.closest(DISMISSABLE);
    if (box && box.matches('.isu-chip')) removeChip(box);
    else if (box) box.remove();
    return;
  }

  const chip = target.closest('[data-isu-chip]');
  if (chip) {
    toggleChip(chip);
    return;
  }

  const close = target.closest('[data-isu-close]');
  if (close) {
    const modal = close.closest('.isu-modal');
    if (modal) { closeModal(modal); return; }
    const drawer = close.closest('.isu-drawer-root');
    if (drawer) closeDrawer(drawer);
    return;
  }

  const toggle = target.closest('[data-isu-nav-toggle]');
  if (toggle) {
    const id = toggle.getAttribute('aria-controls');
    const panel = id ? document.getElementById(id) : null;
    if (!panel) return;
    const open = panel.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    return;
  }

  if (target.closest('[data-isu-theme-toggle]')) {
    toggleTheme();
    return;
  }

  const themeSet = target.closest('[data-isu-theme-set]');
  if (themeSet) setTheme(/** @type {import('./theme.js').ThemePreference} */ (themeSet.getAttribute('data-isu-theme-set')));
}

// Theme buttons show their state with aria-pressed: the toggle is pressed in
// dark theme, a data-isu-theme-set button when its value is the current choice.
function syncThemeControls(root) {
  const controls = root.querySelectorAll('[data-isu-theme-toggle], [data-isu-theme-set]');
  if (controls.length === 0) return;
  const theme = getTheme();
  const preference = getThemePreference();
  controls.forEach((el) => {
    const pressed = el.hasAttribute('data-isu-theme-toggle')
      ? theme === 'dark'
      : el.getAttribute('data-isu-theme-set') === preference;
    el.setAttribute('aria-pressed', String(pressed));
  });
}

// JSON hosts keep their identity and any application-owned siblings. Function
// options always come from this module, never from serialized configuration.
const dataComponents = [
  ['data-isu-tree-table', createTreeTable, { onToggle: 'toggle' }],
  ['data-isu-editable-table', createEditableTable, {
    onChange: 'change', onSave: 'save', onCancel: 'cancel', onCellEdit: 'cell-edit',
    onDirtyChange: 'dirty-change', onSaveError: 'save-error', onSort: 'sort',
    onPageChange: 'page-change', onValidationError: 'validation-error',
  }],
  ['data-isu-dual-listbox', createDualListbox, { onChange: 'change' }],
  ['data-isu-filter-toolbar', createFilterToolbar, { onChange: 'change' }],
  ['data-isu-notification-menu', createNotificationMenu, {
    onItemClick: 'item', onReadChange: 'read', onMarkAllRead: 'read-all', onViewAll: 'view-all',
  }],
];

function initDataComponents(scope) {
  for (const [attr, create, events] of dataComponents) {
    for (const host of scope.querySelectorAll('[' + attr + ']')) {
      if (isInit(host)) continue;
      const options = parseJsonAttribute(host, 'data-options', {});
      if (!options || typeof options !== 'object' || Array.isArray(options)) continue;
      if (create === createFilterToolbar) {
        options.actions = Array.from(host.querySelectorAll(':scope > [data-action]'));
        for (const field of options.filters || []) {
          field.control = Array.from(host.children).find(el => el.matches('input,select') && el.name === field.key);
        }
      }
      function emit(event, detail) {
        return host.dispatchEvent(new CustomEvent('isu:' + event, { bubbles: true, cancelable: true, detail }));
      }
      for (const [key, event] of Object.entries(events)) {
        options[key] = (...args) => emit(event, args.length > 1 ? args : args[0]);
      }
      const element = create(options);
      markInit(host);
      host.append(element);
    }
  }
}

let delegatedInstalled = false;

function installDelegatedActions() {
  if (delegatedInstalled || typeof document === 'undefined') return;
  delegatedInstalled = true;
  document.addEventListener('click', onDelegatedClick);
  onThemeChange(() => syncThemeControls(document));
}

/**
 * Upgrades every `data-isu-*` element inside `root` (default: `document`).
 * Safe to call again after HTMX or other partial DOM swaps.
 * @param {ParentNode} [root]
 */
export function initAuto(root) {
  const scope = root || (typeof document !== 'undefined' ? document : null);
  if (!scope) return;
  initDataComponents(scope);
  initAccordions(scope);
  initTabs(scope);
  initSwitches(scope);
  scope.querySelectorAll('select[data-isu-combobox]:not([multiple])').forEach(select => {
    if (isInit(select)) return;
    createCombobox({ select, size: select.dataset.size, placeholder: select.dataset.placeholder });
    markInit(select);
  });
  initMultiSelects(scope);
  initTooltips(scope);
  initDrawers(scope);
  initModals(scope);
  initMenus(scope);
  initPopovers(scope);
  initSidebars(scope);
  initDatePickers(scope);
  initCopyLinks(scope);
  syncThemeControls(scope);
  installDelegatedActions();
}

export default initAuto;
