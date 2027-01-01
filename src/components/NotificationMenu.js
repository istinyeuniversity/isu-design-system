import { createButton } from './Button.js';
import { createIconButton } from './IconButton.js';
import { createBadge } from './Feedback.js';
import { createEmptyState } from './EmptyState.js';
import { createSkeleton } from './Skeleton.js';
import { wirePopover } from '../js/behaviors/popover.js';
import { t } from '../js/config.js';

const bell = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';

/**
 * @typedef {{id: string|number, title: string, description?: string, time?: string, read?: boolean}} NotificationItem
 * @typedef {object} NotificationMenuOptions
 * @property {NotificationItem[]} [items]
 * @property {boolean} [loading]
 * @property {boolean} [disabled]
 * @property {string} [ariaLabel]
 * @property {(item: NotificationItem) => void} [onItemClick]
 * @property {(item: NotificationItem, read: boolean) => void} [onReadChange]
 * @property {() => void} [onMarkAllRead]
 * @property {string} [viewAllHref] Relative or HTTP(S) destination.
 * @property {() => void} [onViewAll]
 */

/**
 * @typedef {object} NotificationMenuInstance
 * @property {(items: NotificationItem[]) => void} setItems
 * @property {(busy: boolean) => void} setLoading
 * @property {() => number} getUnreadCount
 * @property {() => void} markAllRead
 */

/**
 * @param {NotificationMenuOptions} [options]
 * @returns {HTMLDivElement & NotificationMenuInstance & import('../js/behaviors/popup.js').PopupInstance}
 */
export function createNotificationMenu({
  items = [], loading = false, disabled = false, ariaLabel = t('notifications.label', 'Bildirimler'),
  onItemClick, onReadChange, onMarkAllRead, onViewAll, viewAllHref,
} = {}) {
  const root = document.createElement('div');
  root.className = 'isu-notification-menu';
  const trigger = createIconButton({ icon: bell, ariaLabel, disabled, variant: 'ghost' });
  const badge = createBadge({ variant: 'error' });
  badge.setAttribute('aria-hidden', 'true');
  trigger.append(badge);
  const panel = document.createElement('div');
  panel.className = 'isu-notification-menu-panel';
  panel.setAttribute('aria-label', ariaLabel);
  const status = document.createElement('span');
  status.className = 'isu-sr-only';
  status.setAttribute('role', 'status');
  const all = createButton({
    size: 'sm', variant: 'ghost', label: t('notifications.readAll', 'Tümünü okundu işaretle'), onClick: markAllRead,
  });
  const list = document.createElement('ul');
  panel.append(all, list);
  const label = t('notifications.view', 'Tümünü gör');
  function viewAll() {
    root.close();
    onViewAll?.();
  }
  const link = document.createElement('a');
  if (typeof viewAllHref === 'string' && viewAllHref.trim()) link.href = viewAllHref;
  if (link.protocol === 'http:' || link.protocol === 'https:') {
    link.className = 'isu-button isu-button-sm isu-button-outline';
    link.textContent = label;
    link.addEventListener('click', event => {
      if (!event.button && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) viewAll();
    });
    panel.append(link);
  } else if (onViewAll) {
    panel.append(createButton({ size: 'sm', variant: 'outline', label, onClick: viewAll }));
  }
  root.append(trigger, panel, status);
  wirePopover(root, { trigger, panel, placement: 'bottom-end' });

  let entries = [];
  const getUnreadCount = () => entries.filter(item => !item.read).length;
  function updateCount() {
    const count = getUnreadCount();
    const summary = t('notifications.count', n => n + ' okunmamış', count);
    trigger.setAttribute('aria-label', ariaLabel + ' — ' + summary);
    status.textContent = summary;
    badge.hidden = count === 0;
    badge.textContent = String(count);
    all.hidden = loading || !entries.length;
    all.disabled = !count;
  }
  function updateRow(row, item) {
    row.dataset.read = String(!!item.read);
    const action = row.lastElementChild;
    action.textContent = item.read ? t('notifications.unread', 'Okunmadı işaretle') : t('notifications.read', 'Okundu işaretle');
    action.setAttribute('aria-label', action.textContent + ' — ' + item.title);
  }
  function markAllRead() {
    if (loading || !getUnreadCount()) return;
    const restore = document.activeElement === all;
    entries.forEach((item, i) => {
      item.read = true;
      updateRow(list.children[i], item);
    });
    updateCount();
    if (restore) list.querySelector('button')?.focus();
    onMarkAllRead?.();
  }

  function render() {
    const restore = list.contains(document.activeElement) || document.activeElement === all;
    updateCount();
    list.replaceChildren();
    if (restore) panel.focus({ preventScroll: true });
    list.setAttribute('aria-busy', String(loading));
    if (loading || !entries.length) {
      const row = document.createElement('li');
      row.append(loading ? createSkeleton({ lines: 3 }) : createEmptyState({
        size: 'sm', icon: false, title: t('notifications.empty', 'Bildirim yok'),
      }));
      list.append(row);
      return;
    }
    for (const item of entries) {
      const row = document.createElement('li');
      const text = document.createElement(onItemClick ? 'button' : 'div');
      text.className = 'isu-notification-menu-content';
      if (onItemClick) {
        text.type = 'button';
        text.addEventListener('click', () => { root.close(); onItemClick({ ...item }); });
      }
      const title = document.createElement('span');
      title.textContent = item.title;
      text.append(title);
      for (const value of [item.description, item.time]) {
        if (!value) continue;
        const line = document.createElement('small');
        line.textContent = value;
        text.append(line);
      }
      const action = createButton({ variant: 'ghost', size: 'xs', onClick() {
        item.read = !item.read;
        updateRow(row, item);
        updateCount();
        onReadChange?.({ ...item }, item.read);
      } });
      row.append(text, action);
      updateRow(row, item);
      list.append(row);
    }
  }
  function setItems(next) {
    entries = next.map(item => ({ ...item }));
    render();
  }
  setItems(items);
  return Object.assign(root, {
    setItems, getUnreadCount, markAllRead,
    setLoading(busy) { loading = busy; render(); },
  });
}
