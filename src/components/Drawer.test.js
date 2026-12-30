import { afterEach, expect, it, vi } from 'vitest';
import { createDrawer, openDrawer, closeDrawer } from './Drawer.js';
import { initAuto } from '../js/auto-init.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

it('associates footer actions with a dynamic form while retaining validation', () => {
  const form = document.createElement('form');
  form.id = 'existing';
  const input = document.createElement('input');
  input.required = true;
  form.append(input);
  const submit = vi.fn(e => e.preventDefault());
  form.onsubmit = submit;
  const drawer = createDrawer({ content: () => form, formActions: true });
  document.body.append(drawer);
  const button = drawer.querySelector('[type=submit]');
  expect(button.form).toBe(form);
  expect(button.getAttribute('form')).toBe('existing');
  button.click();
  expect(submit).not.toHaveBeenCalled();
  input.value = 'Ada';
  button.click();
  expect(submit).toHaveBeenCalledOnce();
});

it('initializes template forms once and restores focus on Escape', () => {
  vi.useFakeTimers();
  document.body.innerHTML = '<button data-isu-drawer-target="#tpl">Open</button><template id="tpl" data-form-actions><form><input></form></template>';
  initAuto(document);
  initAuto(document);
  const trigger = document.querySelector('button');
  trigger.focus();
  trigger.click();
  const drawer = document.querySelector('.isu-drawer-root');
  openDrawer(drawer);
  expect(drawer.querySelector('[type=submit]').form).toBe(drawer.querySelector('form'));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  vi.advanceTimersByTime(300);
  expect(document.activeElement).toBe(trigger);
  expect(document.body.classList.contains('isu-no-scroll')).toBe(false);
  openDrawer(drawer);
  closeDrawer(drawer);
  vi.advanceTimersByTime(300);
  expect(drawer.isConnected).toBe(false);
});

it('moves a single existing submit control with its original handler', () => {
  const form = document.createElement('form');
  const submit = document.createElement('button');
  form.append(submit);
  const handler = vi.fn(e => e.preventDefault());
  submit.onclick = handler;
  const drawer = createDrawer({ content: form, formActions: true });
  document.body.append(drawer);
  expect(drawer.querySelector('.isu-drawer-footer').lastChild).toBe(submit);
  expect(submit.form).toBe(form);
  submit.click();
  expect(handler).toHaveBeenCalledOnce();
});
