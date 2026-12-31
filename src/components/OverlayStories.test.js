import { afterEach, expect, it, vi } from 'vitest';
import { configure, resetConfig } from '../js/config.js';
import { Bottom, NativeForm } from './Drawer.stories.js';
import { Form, Large } from './Modal.stories.js';
import { DocumentActions, OpenUpwards } from './Menu.stories.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  resetConfig();
});

function mount(element) {
  vi.useFakeTimers();
  document.body.append(element);
  const trigger = element.matches('button') ? element : element.querySelector('button');
  trigger.focus();
  trigger.click();
  vi.advanceTimersByTime(300);
  return trigger;
}

function escape() {
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  vi.advanceTimersByTime(300);
}

it.each([Bottom, Large])('previews the same content as the local download and restores focus', story => {
  configure({ locale: 'en' });
  const trigger = mount(story());
  const dialog = document.querySelector('[role="dialog"]');
  const link = dialog.querySelector('a[download]');
  expect(dialog.querySelector('dl').textContent).toContain(link.download);
  const preview = dialog.querySelector('button.isu-button-outline');
  preview.focus();
  preview.click();
  vi.advanceTimersByTime(300);
  const body = Array.from(document.querySelectorAll('.isu-modal-body')).at(-1);
  expect(body.textContent).toBe(decodeURIComponent(link.href.split(',')[1]));
  escape();
  expect(document.activeElement).toBe(preview);
  escape();
  expect(document.activeElement).toBe(trigger);
});

it.each([OpenUpwards, DocumentActions])('closes the menu before opening the preview', story => {
  const trigger = mount(story());
  document.querySelector('[role="menuitem"]').click();
  vi.advanceTimersByTime(300);
  expect(trigger.getAttribute('aria-expanded')).toBe('false');
  expect(document.querySelector('.isu-modal-body').textContent).toContain('14785236.txt');
  escape();
  expect(document.activeElement).toBe(trigger);
});

it.each([Form, NativeForm])('keeps the dialog open until the native form is valid', story => {
  const trigger = mount(story());
  const submit = document.querySelector('button[type="submit"]');
  submit.click();
  expect(submit.form.checkValidity()).toBe(false);
  for (const input of submit.form.querySelectorAll('input')) input.value = 'ada@example.com';
  submit.click();
  vi.advanceTimersByTime(300);
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(document.querySelector('[role="status"]').textContent).toContain('ada@example.com');
  expect(document.activeElement).toBe(trigger);
});
