import { describe, expect, it, vi } from 'vitest';
import ISU, * as named from './index.js';

describe('package entry exports', () => {
  it('exposes every function on the ISU object as a named export', () => {
    const missing = Object.entries(ISU)
      .filter(([key, value]) => typeof value === 'function' && key !== 'init')
      .map(([key]) => key)
      .filter((key) => named[key] !== ISU[key]);

    expect(missing).toEqual([]);
  });

  it('exports initAuto (and init) as the same function as ISU.init', () => {
    expect(named.initAuto).toBe(ISU.init);
    expect(named.init).toBe(ISU.init);
    expect(named.version).toBe(ISU.version);
  });

  it('exposes every factory exported by src/components (except the legacy Navigation tabs)', () => {
    const modules = import.meta.glob(['../components/*.js', '!../components/*.stories.js', '!../components/*.test.js'], { eager: true });
    expect(Object.keys(modules).length).toBeGreaterThan(30);
    const missing = [];
    for (const [file, mod] of Object.entries(modules)) {
      for (const [name, value] of Object.entries(mod)) {
        if (typeof value !== 'function') continue;
        if (file.endsWith('/Navigation.js') && name === 'createTabs') continue;
        if (ISU[name] !== value) missing.push(`${file.split('/').pop()}:${name}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('every create* factory works without arguments and returns an Element', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const needsTarget = new Set(['createMultiSelect', 'createFilterSelect']);
    const failures = [];
    for (const [name, fn] of Object.entries(ISU)) {
      if (!name.startsWith('create') || needsTarget.has(name)) continue;
      try {
        const el = fn();
        if (!(el instanceof Element)) failures.push(`${name}: returned ${typeof el}`);
      } catch (error) {
        failures.push(`${name}: ${error.message}`);
      }
    }
    warn.mockRestore();
    expect(failures).toEqual([]);
  });
});
