import { expect, it, vi } from 'vitest';
import { createSearchbar, createNumberInput, createPinInput, createCopyLink } from '../index.js';

it('forwards focus locally when the host wraps HTMLElement.focus with a setter', () => {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'focus');
  const setter = vi.fn();
  Object.defineProperty(HTMLElement.prototype, 'focus', {
    configurable: true, get: () => descriptor.value, set: setter,
  });
  try {
    for (const create of [createSearchbar, createNumberInput, createPinInput, createCopyLink]) {
      const control = create();
      document.body.append(control);
      control.focus();
      expect(document.activeElement).toBe(control.querySelector('input'));
      control.remove();
    }
    expect(setter).not.toHaveBeenCalled();
  } finally {
    Object.defineProperty(HTMLElement.prototype, 'focus', descriptor);
  }
});
