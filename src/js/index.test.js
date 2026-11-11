import { describe, expect, it } from 'vitest';
import ISU, * as named from './index.js';

describe('package entry exports', () => {
  it('exposes every function on the ISU object as a named export', () => {
    const missing = Object.entries(ISU)
      .filter(([key, value]) => typeof value === 'function' && key !== 'init')
      .map(([key]) => key)
      .filter((key) => named[key] !== ISU[key]);

    expect(missing).toEqual([]);
  });

  it('exports initAuto as the same function as ISU.init', () => {
    expect(named.initAuto).toBe(ISU.init);
  });
});
