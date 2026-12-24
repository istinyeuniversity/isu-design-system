import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// A fixed Tailwind gray/red text color looks right in light theme only: in dark
// theme it lands on a dark surface (cards, modals, popovers) and becomes
// unreadable. Text colors come from the theme variables (--text-*, --error),
// which change with <html data-theme>.
const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'isu.css'), 'utf8');

function utilityBlocks() {
  const blocks = [];
  for (const match of css.matchAll(/@utility (isu-[a-z0-9-]+) \{/g)) {
    let depth = 1;
    let index = match.index + match[0].length;
    while (depth > 0 && index < css.length) {
      if (css[index] === '{') depth += 1;
      if (css[index] === '}') depth -= 1;
      index += 1;
    }
    blocks.push({ name: match[1], body: css.slice(match.index, index) });
  }
  return blocks;
}

function hasDarkOverride(name) {
  return new RegExp(`\\[data-theme="dark"\\][^{]*\\.${name}(?![\\w-])[^{]*\\{[^}]*(?<![-\\w])color:`).test(css);
}

describe('text colors in dark theme', () => {
  it('uses theme variables, not fixed gray/red text utilities', () => {
    // Status icon tints (text-red-400, text-green-400, …) read on both surfaces and stay.
    const fixedText = /(?<![\w:-])(?:hover:)?text-(?:(?:gray|neutral|slate)-\d{2,3}|red-[5-9]00)(?![\w-])/;
    const offenders = utilityBlocks()
      .filter(({ body }) => body.split('\n').some((line) => fixedText.test(line) && !line.includes('dark:')))
      .filter(({ name, body }) => !/dark:(?:hover:)?text-/.test(body) && !hasDarkOverride(name))
      .map(({ name }) => name);
    expect(offenders).toEqual([]);
  });
});

describe('secondary button in dark theme', () => {
  it('does not share the dark card surface', () => {
    const block = (name) => utilityBlocks().find((b) => b.name === name).body;
    const darkRule = (body, prop) =>
      body.match(new RegExp(`\\[data-theme='dark'\\] & \\{[^}]*${prop}:\\s*([^;]+);`))?.[1].trim();
    const card = block('isu-card');
    const button = block('isu-button-secondary');
    expect(darkRule(button, 'background-color')).not.toBe(darkRule(card, 'background-color'));
    expect(darkRule(button, 'border-color')).not.toBe(darkRule(card, 'border-color'));
  });
});

describe('solid fills in dark theme', () => {
  const tokens = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'generated/tokens.css'), 'utf8');
  const darkTokens = tokens.match(/\[data-theme="dark"\] \{([^}]*)\}/)[1];
  const darkToken = (name) => darkTokens.match(new RegExp(`--${name}: (#[0-9a-f]{6});`, 'i'))?.[1];

  // WCAG 2 relative luminance and contrast ratio.
  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5]
      .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
      .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrastWithWhite = (hex) => 1.05 / (luminance(hex) + 0.05);

  it.each(['isu-primary-solid', 'isu-primary-solid-hover', 'error-solid', 'error-solid-hover'])('--%s meets AA (4.5:1) with white text', (name) => {
    const value = darkToken(name);
    expect(value).toBeDefined();
    expect(contrastWithWhite(value)).toBeGreaterThanOrEqual(4.5);
  });

  it('form error text uses --error, not the darker fill', () => {
    const { body } = utilityBlocks().find(({ name }) => name === 'isu-form-error');
    expect(body).toMatch(/\[data-theme='dark'\] & \{\s*color: var\(--error\);/);
  });
});
