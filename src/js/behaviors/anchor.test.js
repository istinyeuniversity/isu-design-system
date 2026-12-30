import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMenu } from '../index.js';

const rect = (top, left, width, height) => ({
  top, left, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {},
});

function mountMenu({ placement = 'bottom-start', clip = true, triggerRect = rect(100, 300, 40, 40), size = [160, 120] } = {}) {
  const menu = createMenu({ items: [{ label: 'Düzenle' }, { label: 'Sil', danger: true }], placement });
  const container = document.createElement('div');
  if (clip) container.style.overflow = 'auto';
  container.append(menu);
  document.body.append(container);
  const panel = menu.querySelector('.isu-menu');
  vi.spyOn(menu, 'getBoundingClientRect').mockImplementation(() => triggerRect);
  vi.spyOn(container, 'getBoundingClientRect').mockImplementation(() => rect(0, 0, 1000, 700));
  Object.defineProperty(panel, 'offsetWidth', { configurable: true, value: size[0] });
  Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: size[1] });
  return { menu, panel, container };
}

afterEach(() => {
  document.body.click();
  document.body.replaceChildren();
  vi.restoreAllMocks();
  window.innerHeight = 768;
});

describe('anchored menu panel', () => {
  it('keeps the CSS placement outside clipping containers', () => {
    const { menu, panel } = mountMenu({ clip: false });
    menu.open();
    expect(panel.style.position).toBe('');
  });

  it('is fixed below its trigger inside a clipping container, and restored on close', () => {
    const { menu, panel } = mountMenu();
    menu.open();
    expect(panel.style.position).toBe('fixed');
    expect(panel.style.top).toBe('146px'); // trigger bottom 140 + 6 gap
    expect(panel.style.left).toBe('300px');
    menu.close();
    expect(panel.style.position).toBe('');
    expect(panel.style.top).toBe('');
  });

  it('aligns the end placement to the trigger right edge', () => {
    const { menu, panel } = mountMenu({ placement: 'bottom-end' });
    menu.open();
    expect(panel.style.left).toBe('180px'); // 340 - 160
  });

  it('opens upward when there is no room below', () => {
    window.innerHeight = 700;
    const { menu, panel } = mountMenu({ triggerRect: rect(600, 300, 40, 40) });
    menu.open();
    expect(panel.style.top).toBe('474px'); // 600 - 6 - 120
  });

  it('closes when the trigger scrolls out of its container', () => {
    const { menu, container } = mountMenu();
    menu.open();
    vi.spyOn(container, 'getBoundingClientRect').mockImplementation(() => rect(500, 0, 1000, 200));
    container.dispatchEvent(new Event('scroll'));
    expect(menu.isOpen()).toBe(false);
  });
});

it('constrains a tall menu outside scroll containers and resets it on close', () => {
  const { menu, panel } = mountMenu({ clip: false, size: [160, 900] });
  menu.open();
  expect(panel.style.maxHeight).toBe('614px');
  menu.close();
  expect(panel.style.maxHeight).toBe('');
});

it('skips hidden choices and updates radio selection with focus restoration', () => {
  const menu = createMenu({ items: [{ label: 'A', selected: true }, { label: 'B' }, { label: 'C', selected: false }] });
  document.body.append(menu);
  const [first, hidden, last] = menu.querySelectorAll('.isu-menu-item');
  hidden.hidden = true;
  menu.open();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
  expect(document.activeElement).toBe(last);
  last.click();
  expect(first.getAttribute('aria-checked')).toBe('false');
  expect(last.getAttribute('aria-checked')).toBe('true');
  expect(document.activeElement).toBe(menu.firstChild);
});

it('closes on page scroll even when the trigger stays inside its table', () => {
  const { menu, container } = mountMenu();
  menu.open();
  vi.spyOn(menu, 'getBoundingClientRect').mockReturnValue(rect(-100, 30, 40, 40));
  vi.spyOn(container, 'getBoundingClientRect').mockReturnValue(rect(-150, 0, 1000, 200));
  window.dispatchEvent(new Event('scroll'));
  expect(menu.isOpen()).toBe(false);
});

it('repositions dynamic panels and disconnects observation on close', () => {
  let resize;
  const disconnect = vi.fn();
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback) { resize = callback; }
    observe() {}
    disconnect() { disconnect(); }
  });
  try {
    const { menu, panel } = mountMenu({ triggerRect: rect(500, 100, 40, 40) });
    menu.open();
    expect(panel.style.top).toBe('546px');
    Object.defineProperty(panel, 'offsetHeight', { value: 350 });
    resize();
    expect(panel.style.top).toBe('144px');
    menu.close();
    expect(disconnect).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
