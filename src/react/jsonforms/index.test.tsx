import { isuStringControlTester } from './index.js';

describe('JSON Forms testers', () => {
  it('string tester ranks applicable schema', () => {
    const testerRank = isuStringControlTester(
      { type: 'Control', scope: '#/properties/name' } as any,
      { type: 'string' } as any,
      {} as any
    );
    expect(testerRank).toBeGreaterThan(0);
  });
});

