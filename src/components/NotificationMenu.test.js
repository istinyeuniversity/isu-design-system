import { afterEach, expect, it, vi } from 'vitest';
import { createNotificationMenu } from './NotificationMenu.js';

afterEach(() => {
  document.body.click();
  document.body.replaceChildren();
});

const items = [{ id: 1, title: '<b>New</b>' }, { id: 2, title: 'Info', read: true }];
it('toggles a single item, updates the counter and marks all without changing the source', () => {
  const onReadChange = vi.fn();
  const onMarkAllRead = vi.fn();
  const el = createNotificationMenu({ items, onReadChange, onMarkAllRead });
  expect(el.querySelector('b')).toBeNull();
  expect(el.getUnreadCount()).toBe(1);
  const button = el.querySelector('li button');
  button.click();
  expect(onReadChange).toHaveBeenCalledWith({ ...items[0], read: true }, true);
  expect(el.querySelector('.isu-badge').hidden).toBe(true);
  button.click();
  expect(el.getUnreadCount()).toBe(1);
  el.markAllRead();
  expect(onMarkAllRead).toHaveBeenCalledOnce();
  expect(items[0].read).toBeUndefined();
});

it('accepts updated items and restores focus on view all', () => {
  const onViewAll = vi.fn();
  const el = createNotificationMenu({ loading: true, onViewAll });
  document.body.append(el);
  expect(el.querySelector('ul').getAttribute('aria-busy')).toBe('true');
  el.setLoading(false);
  expect(el.querySelector('.isu-empty-state')).toBeTruthy();
  el.setItems(items);
  el.open();
  el.querySelector('[role=dialog]').lastChild.click();
  expect(onViewAll).toHaveBeenCalledOnce();
  expect(document.activeElement).toBe(el.firstChild);
});
