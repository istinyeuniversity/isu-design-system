import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ISU, { configure, createAlert, createToast, getConfig, toast } from '../js/index.js';
import { resetConfig } from '../js/config.js';

const items = () => [...document.querySelectorAll('.isu-toast-item')];
const messages = () => items().map(item => item.querySelector('p').textContent);

describe('toast manager', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    toast.clear();
    resetConfig();
    document.body.replaceChildren();
    vi.useRealTimers();
  });

  it('shares the public API and renders safe text with localized dismissal', () => {
    expect(ISU.toast).toBe(toast);
    configure({ locale: 'tr' });
    toast.error('<img>', { title: 'Error' });
    toast.warning('Warning');
    toast.info('Info');
    expect(items().map(i => i.getAttribute('role'))).toEqual(['alert', 'alert', 'status']);
    expect(items()[0].querySelector('img')).toBeNull();
    expect(messages()[0]).toBe('<img>');
    items()[0].querySelector('button[aria-label="Kapat"]').click();
    expect(messages()).toEqual(['Warning', 'Info']);
  });

  it('starts timers only when a slot opens and deduplicates waiting and active messages', () => {
    configure({ toast: { maxVisible: 1, duration: 100, position: 'top-left' } });
    const first = toast.success('Saved');
    expect(toast.success('Saved')).toBe(first);
    const next = toast.info('Saved');
    expect(toast.info('Saved')).toBe(next);
    toast.info('Saved', { title: 'Other' });
    const stack = items()[0].parentNode;
    expect(stack.classList.contains('top-4')).toBe(true);
    expect(items()).toHaveLength(1);
    vi.advanceTimersByTime(199);
    expect(items()[0].classList.contains('isu-toast-info')).toBe(true);
    expect(items()[0].querySelector('h4')).toBeNull();
    vi.advanceTimersByTime(1);
    expect(items()[0].querySelector('h4').textContent).toBe('Other');
    vi.advanceTimersByTime(100);
    expect(stack.isConnected).toBe(false);
  });

  it('pauses until both hover and keyboard focus leave and resumes the remaining time', () => {
    toast.info('Read', { duration: 1000 });
    const [item] = items();
    const button = item.querySelector('button');
    vi.advanceTimersByTime(600);
    item.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(1000);
    button.focus();
    item.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(1000);
    button.blur();
    vi.advanceTimersByTime(399);
    expect(item.isConnected).toBe(true);
    vi.advanceTimersByTime(1);
    expect(item.isConnected).toBe(false);
  });

  it('cancels queued entries, clears timers and leaves standalone items alone', () => {
    const standalone = createToast({ message: 'Standalone', duration: 0 });
    document.body.append(standalone);
    configure({ toast: { maxVisible: 1 } });
    const close = toast.error('Persistent', { duration: 0 });
    const skip = toast.success('Skip');
    toast.info('Next');
    skip();
    vi.advanceTimersByTime(10000);
    expect(messages()).toEqual(['Standalone', 'Persistent']);
    close();
    close();
    expect(messages()).toEqual(['Standalone', 'Next']);
    toast.info('Queued');
    toast.clear();
    expect(vi.getTimerCount()).toBe(0);
    expect(messages()).toEqual(['Standalone']);
    toast.success('New');
    expect(messages()).toEqual(['Standalone', 'New']);
  });

  it('validates, merges and resets defaults without leaking mutations', () => {
    configure({ toast: { deduplicate: false } });
    configure({ toast: { duration: 50 } });
    getConfig().toast.duration = 0;
    for (const bad of [{ duration: -1 }, { maxVisible: 0 }, { position: 'other' }, { deduplicate: 0 }]) {
      expect(() => configure({ toast: bad })).toThrow(TypeError);
    }
    expect(() => toast.info('Bad', { duration: NaN })).toThrow(TypeError);
    toast.info('Same');
    toast.info('Same');
    expect(items()).toHaveLength(2);
    vi.advanceTimersByTime(50);
    expect(items()).toHaveLength(0);
    resetConfig();
    expect(getConfig().toast.duration).toBe(5000);
  });

  it('preserves standalone timeouts and alert dismissal', () => {
    const alert = createAlert({ dismissible: true });
    document.body.append(alert, createToast());
    alert.querySelector('button').click();
    expect(alert.isConnected).toBe(false);
    vi.advanceTimersByTime(5000);
    expect(items()).toHaveLength(0);
  });
});
