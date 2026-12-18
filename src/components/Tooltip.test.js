import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attachTooltip } from './Tooltip.js';
import { initAuto } from '../js/auto-init.js';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../css/isu.css'),
  'utf8',
);

// jsdom cannot evaluate :hover, so the CSS rule that shows the tooltip is
// checked in the source. It was lost once in the Tailwind v4 migration.
describe('Tooltip', () => {
  it('shows on hover, keyboard focus and .is-open', () => {
    for (const state of [':hover', ':focus-visible', '.is-open']) {
      expect(css).toContain(`[data-tooltip]${state}::before`);
      expect(css).toContain(`[data-tooltip]${state}::after`);
    }
  });

  it('does not force tooltips open inside an open modal or drawer', () => {
    expect(css).not.toMatch(/&\s+\[data-tooltip\]/);
  });

  it('attachTooltip sets the attributes and an accessible name', () => {
    const span = document.createElement('span');
    attachTooltip(span, 'Help', 'bottom');
    expect(span.getAttribute('data-tooltip')).toBe('Help');
    expect(span.getAttribute('data-tooltip-placement')).toBe('bottom');
    expect(span.getAttribute('tabindex')).toBe('0');
    expect(span.getAttribute('aria-label')).toBe('Help');
  });

  it('data-isu-tooltip is upgraded by init', () => {
    const host = document.createElement('div');
    host.innerHTML = '<button data-isu-tooltip="Save" data-placement="right">S</button>';
    initAuto(host);
    const btn = host.querySelector('button');
    expect(btn.getAttribute('data-tooltip')).toBe('Save');
    expect(btn.getAttribute('data-tooltip-placement')).toBe('right');
  });
});
