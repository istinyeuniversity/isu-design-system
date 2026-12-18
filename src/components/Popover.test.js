import { afterEach, describe, expect, it, vi } from 'vitest';
import ISU, { createMenu, createPopover, initAuto } from '../js/index.js';
import { configure, resetConfig } from '../js/config.js';

function mount(options) {
  const root = createPopover(options);
  document.body.append(root);
  return { root, trigger: root.firstElementChild, panel: root.lastElementChild };
}

function key(el, value) {
  return el.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }));
}

afterEach(() => {
  document.body.click();
  document.body.replaceChildren();
  resetConfig();
  vi.restoreAllMocks();
});

describe('popover', () => {
  it('opens once, renders plain text safely and restores focus on Escape', () => {
    configure({ locale: 'tr' });
    const onOpenChange = vi.fn();
    const { root, trigger, panel } = mount({ content: '<b>Details</b>', onOpenChange });
    expect(ISU.createPopover).toBe(createPopover);
    expect(panel.hidden).toBe(true);
    expect(panel.getAttribute('aria-label')).toBe('Ayrıntılar');
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    trigger.click();
    root.open();
    expect(panel.textContent).toBe('<b>Details</b>');
    expect(panel.querySelector('b')).toBeNull();
    expect(document.activeElement).toBe(panel);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(key(panel, 'Escape')).toBe(false);
    root.close();
    expect(document.activeElement).toBe(trigger);
    expect(panel.hidden).toBe(true);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('preserves interactive children, normal keys and the outside focus target', () => {
    const content = document.createElement('input');
    const { root, panel } = mount({ content, ariaLabel: 'Filter' });
    const outside = document.createElement('button');
    document.body.append(outside);
    root.toggle();
    expect(panel.getAttribute('aria-label')).toBe('Filter');
    content.focus();
    content.click();
    expect(key(content, 'ArrowDown')).toBe(true);
    expect(key(content, 'Tab')).toBe(true);
    expect(root.isOpen()).toBe(true);
    outside.focus();
    expect(root.isOpen()).toBe(false);
    expect(document.activeElement).toBe(outside);
    root.open();
    document.body.click();
    expect(root.isOpen()).toBe(false);
  });

  it('enhances markup once and preserves the supplied ID and name', () => {
    document.body.innerHTML = '<div data-isu-popover><button>Show</button><div hidden id="help" aria-label="Help">Text</div></div>';
    initAuto(document);
    initAuto(document);
    const root = document.body.firstElementChild;
    root.firstElementChild.click();
    expect(root.firstElementChild.getAttribute('aria-controls')).toBe('help');
    expect(root.lastElementChild.getAttribute('aria-label')).toBe('Help');
    expect(root.isOpen()).toBe(true);
    root.firstElementChild.click();
    expect(root.isOpen()).toBe(false);
  });

  it('respects disabled triggers and flips when the viewport edge is close', () => {
    const trigger = document.createElement('button');
    trigger.disabled = true;
    const { root, panel } = mount({ trigger });
    root.open();
    expect(root.isOpen()).toBe(false);
    trigger.disabled = false;
    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue({
      left: innerWidth - 50, right: innerWidth, top: innerHeight - 40, bottom: innerHeight,
    });
    Object.defineProperty(panel, 'offsetWidth', { value: 280 });
    root.open();
    expect(panel.classList.contains('isu-menu-top-end')).toBe(true);
    root.close();
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps menu-specific navigation and skips disabled items', () => {
    const menu = createMenu({ items: [{ label: 'A' }, { label: 'B', disabled: true }, { label: 'C' }] });
    document.body.append(menu);
    const [first, , last] = menu.querySelectorAll('[role=menuitem]');
    key(menu.firstElementChild, 'ArrowUp');
    expect(document.activeElement).toBe(last);
    key(last, 'ArrowUp');
    expect(document.activeElement).toBe(first);
    key(first, 'Escape');
    expect(menu.isOpen()).toBe(false);
    expect(document.activeElement).toBe(menu.firstElementChild);
  });
});
