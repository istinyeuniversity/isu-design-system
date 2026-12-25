import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const root = document.documentElement;
const click = (el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));

// Controllable `prefers-color-scheme: dark` (jsdom has no matchMedia).
function mockSystemTheme(dark) {
  const listeners = new Set();
  const media = {
    get matches() { return state.dark; },
    addEventListener: (_type, fn) => listeners.add(fn),
    removeEventListener: (_type, fn) => listeners.delete(fn),
  };
  const state = {
    dark,
    set(value) {
      state.dark = value;
      listeners.forEach((fn) => fn({ matches: value }));
    },
  };
  window.matchMedia = vi.fn(() => media);
  return state;
}

// theme.js keeps "initialized" state: load a fresh copy per test.
async function loadTheme() {
  vi.resetModules();
  return import('./theme.js');
}

beforeEach(() => {
  localStorage.clear();
  root.removeAttribute('data-theme');
  root.removeAttribute('data-isu-theme-preference');
  mockSystemTheme(false);
});

afterEach(() => {
  delete window.matchMedia;
  document.body.innerHTML = '';
});

describe('theme', () => {
  it('keeps the current default without a saved choice: light, or the server data-theme', async () => {
    let theme = await loadTheme();
    theme.initTheme();
    expect(theme.getTheme()).toBe('light');
    expect(theme.getThemePreference()).toBe('light');

    root.setAttribute('data-theme', 'dark');
    root.removeAttribute('data-isu-theme-preference');
    theme = await loadTheme();
    theme.initTheme();
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(theme.getThemePreference()).toBe('dark');
  });

  it('setTheme switches <html>, remembers the choice and fires isu:themechange once', async () => {
    const theme = await loadTheme();
    const listener = vi.fn();
    const stop = theme.onThemeChange(listener);

    theme.setTheme('dark');
    theme.setTheme('dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('isu-theme')).toBe('dark');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ theme: 'dark', preference: 'dark' });

    stop();
    theme.setTheme('light');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  describe('switches in one frame (data-isu-theme-switching)', () => {
    // jsdom has no layout: record what <html> looks like when styles are read.
    const attrs = () => ({
      theme: root.getAttribute('data-theme'),
      preference: root.getAttribute('data-isu-theme-preference'),
      switching: root.hasAttribute('data-isu-theme-switching'),
    });
    let steps;

    beforeEach(() => {
      steps = [];
      Object.defineProperty(root, 'offsetHeight', {
        configurable: true,
        get() { steps.push({ step: 'styles', ...attrs() }); return 0; },
      });
    });

    afterEach(() => { delete root.offsetHeight; });

    it('computes styles with the new theme after the listeners, then removes the attribute', async () => {
      const theme = await loadTheme();
      const stop = theme.onThemeChange(() => steps.push({ step: 'event', ...attrs() }));

      theme.setTheme('dark');
      const dark = { theme: 'dark', preference: 'dark', switching: true };
      expect(steps).toEqual([{ step: 'event', ...dark }, { step: 'styles', ...dark }]);
      expect(root.hasAttribute('data-isu-theme-switching')).toBe(false);
      stop();
    });

    it('does nothing when theme and preference stay the same', async () => {
      const theme = await loadTheme();
      theme.setTheme('dark');
      steps = [];
      const listener = vi.fn();
      const stop = theme.onThemeChange(listener);

      theme.setTheme('dark');
      expect(listener).not.toHaveBeenCalled();
      expect(steps).toEqual([]);
      expect(root.hasAttribute('data-isu-theme-switching')).toBe(false);
      stop();
    });

    it('also covers changes from the OS and another tab', async () => {
      const system = mockSystemTheme(false);
      const theme = await loadTheme();
      theme.setTheme('system');
      steps = [];

      system.set(true);
      expect(steps).toEqual([{ step: 'styles', theme: 'dark', preference: 'system', switching: true }]);
      steps = [];
      window.dispatchEvent(new StorageEvent('storage', { key: 'isu-theme', newValue: 'light' }));
      expect(steps).toEqual([{ step: 'styles', theme: 'light', preference: 'light', switching: true }]);
      expect(root.hasAttribute('data-isu-theme-switching')).toBe(false);
    });
  });

  it('a saved choice wins over the server default on the next page load', async () => {
    localStorage.setItem('isu-theme', 'dark');
    root.setAttribute('data-theme', 'light');
    const theme = await loadTheme();
    theme.initTheme();
    expect(theme.getTheme()).toBe('dark');
  });

  it("'system' follows the operating system, also when it changes later", async () => {
    const system = mockSystemTheme(true);
    const theme = await loadTheme();
    theme.setTheme('system');
    expect(theme.getTheme()).toBe('dark');
    expect(theme.getThemePreference()).toBe('system');

    system.set(false);
    expect(theme.getTheme()).toBe('light');

    theme.setTheme('dark');
    system.set(false);
    expect(theme.getTheme()).toBe('dark');
  });

  it('data-theme="system" on <html> opts into following the OS', async () => {
    mockSystemTheme(true);
    root.setAttribute('data-theme', 'system');
    const theme = await loadTheme();
    theme.initTheme();
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(theme.getThemePreference()).toBe('system');
  });

  it('toggleTheme flips light/dark, starting from the applied theme', async () => {
    mockSystemTheme(true);
    const theme = await loadTheme();
    theme.setTheme('system');
    expect(theme.toggleTheme()).toBe('light');
    expect(theme.getThemePreference()).toBe('light');
    expect(theme.toggleTheme()).toBe('dark');
  });

  it('ignores an unknown theme with a warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const theme = await loadTheme();
    theme.setTheme('blue');
    expect(root.hasAttribute('data-theme')).toBe(false);
    expect(localStorage.getItem('isu-theme')).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it('follows a change made in another tab', async () => {
    const theme = await loadTheme();
    theme.initTheme();
    window.dispatchEvent(new StorageEvent('storage', { key: 'isu-theme', newValue: 'dark' }));
    expect(theme.getTheme()).toBe('dark');
    window.dispatchEvent(new StorageEvent('storage', { key: 'other', newValue: 'light' }));
    expect(theme.getTheme()).toBe('dark');
  });

  it('getThemeScript applies the saved theme on its own (head script)', async () => {
    const theme = await loadTheme();
    localStorage.setItem('isu-theme', 'dark');
    // Trusted: the library's own generated source.
    new Function(theme.getThemeScript())();
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(root.getAttribute('data-isu-theme-preference')).toBe('dark');
  });
});

describe('declarative theme controls', () => {
  it('data-isu-theme-toggle and data-isu-theme-set switch the theme and show aria-pressed', async () => {
    const theme = await loadTheme();
    const { initAuto } = await import('./auto-init.js');
    document.body.innerHTML = `
      <button type="button" data-isu-theme-toggle>Koyu tema</button>
      <button type="button" data-isu-theme-set="light">Açık</button>
      <button type="button" data-isu-theme-set="system">Sistem</button>`;
    initAuto(document);
    const toggle = document.querySelector('[data-isu-theme-toggle]');
    const light = document.querySelector('[data-isu-theme-set="light"]');
    const system = document.querySelector('[data-isu-theme-set="system"]');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(light.getAttribute('aria-pressed')).toBe('true');

    click(toggle);
    expect(theme.getTheme()).toBe('dark');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(light.getAttribute('aria-pressed')).toBe('false');

    click(system);
    expect(theme.getThemePreference()).toBe('system');
    expect(system.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
  });
});
