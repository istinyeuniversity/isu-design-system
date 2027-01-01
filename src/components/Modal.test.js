import { afterEach, expect, it, vi } from 'vitest';
import { closeModal, createModal, openModal } from './Modal.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

it('restores focus and scroll after each Escape on a reused modal', () => {
  vi.useFakeTimers();
  const onClose = vi.fn();
  const modal = createModal({ title: 'Details', onClose });
  for (let cycle = 1; cycle <= 2; cycle++) {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    trigger.focus();
    openModal(modal);
    vi.advanceTimersByTime(32);
    expect(modal.classList.contains('is-open')).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    vi.advanceTimersByTime(300);
    expect(modal.isConnected).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(document.body.classList.contains('isu-no-scroll')).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(cycle);
  }
});

it('ignores duplicate opens and never reopens a closing modal on the next frame', () => {
  vi.useFakeTimers();
  const modal = createModal();
  openModal(modal);
  openModal(modal);
  closeModal(modal);
  openModal(modal);
  vi.advanceTimersByTime(300);
  expect(modal.getAttribute('aria-hidden')).toBe('true');
  expect(modal.classList.contains('is-open')).toBe(false);
  expect(document.body.classList.contains('isu-no-scroll')).toBe(false);
});
