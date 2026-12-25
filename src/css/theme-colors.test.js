import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// A fixed Tailwind gray/red text color looks right in light theme only: in dark
// theme it lands on a dark surface (cards, modals, popovers) and becomes
// unreadable. Text colors come from the theme variables (--text-*, --error),
// which change with <html data-theme>.
const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'isu.css'), 'utf8');
const customCss = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'custom-utilities.css'), 'utf8');
const tokensCss = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'generated/tokens.css'), 'utf8');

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

describe('variants keep their own color in dark theme', () => {
  const block = (name) => utilityBlocks().find((b) => b.name === name)?.body ?? '';
  const darkRules = (name, state = '') => [...block(name)
    .matchAll(/\[data-theme='dark'\] &(:hover)? \{([^}]*)\}/g)]
    .filter(([, pseudo = '']) => pseudo === state)
    .map(([, , body]) => body)
    .join('');

  // The dark rule of isu-icon-button is more specific than a plain variant rule.
  it.each([
    ['isu-icon-button-danger', 'var(--error)', 'var(--error-bg)'],
    ['isu-icon-button-primary', 'white', 'var(--isu-primary-solid-hover)'],
  ])('%s is not grayed out by isu-icon-button', (name, color, hoverBackground) => {
    expect(darkRules(name)).toContain(`color: ${color};`);
    expect(darkRules(name, ':hover')).toContain(`color: ${color};`);
    expect(darkRules(name, ':hover')).toContain(`background-color: ${hoverBackground};`);
  });

  it('isu-badge-secondary does not share the dark card surface', () => {
    const background = darkRules('isu-badge-secondary').match(/background-color:\s*([^;]+);/)?.[1];
    expect(background).toBeDefined();
    expect(background).not.toBe('var(--bg-tertiary)');
  });

  it('uses --isu-primary, not the fixed Tailwind primary color', () => {
    // isu-link sets its dark hover color itself.
    const fixedPrimary = /(?<![\w-])(?:text|bg|border|ring)-primary(?![\w-])/;
    const offenders = [...utilityBlocks(), { name: 'custom-utilities.css', body: customCss }]
      .filter(({ body }) => body.split('\n').some((line) => line.includes('@apply') || /^\s+(?:focus|hover|checked)[\w-]*:/.test(line)
        ? fixedPrimary.test(line) : false))
      .map(({ name }) => name);
    expect(offenders).toEqual([]);
  });
});

describe('CSS variables', () => {
  it('are defined, or used with a fallback', () => {
    const source = [css, customCss, tokensCss].join('\n');
    const defined = new Set([...source.matchAll(/(--[a-z][\w-]*)\s*:/g)].map((m) => m[1]));
    const used = new Set([...source.matchAll(/var\((--[a-z][\w-]*)\)/g)].map((m) => m[1]));
    expect([...used].filter((name) => !defined.has(name))).toEqual([]);
  });
});

describe('component gaps', () => {
  const block = (name) => utilityBlocks().find((b) => b.name === name)?.body ?? '';

  it('isu-select draws no dropdown arrow on a list box', () => {
    expect(block('isu-select')).toMatch(/\[multiple\][^{]*\{[^}]*background-image: none;/);
  });

  it('isu-data-table-scroll contains absolutely positioned cell content (isu-sr-only)', () => {
    expect(block('isu-data-table-scroll')).toContain('position: relative;');
  });

  it('isu-toggle-group-item separates an icon from its text', () => {
    expect(block('isu-toggle-group-item')).toContain('gap: 0.5rem;');
  });

  it('isu-icon-button sizes the icon that createIconButton wraps', () => {
    for (const name of ['isu-icon-button', 'isu-icon-button-sm', 'isu-icon-button-md', 'isu-icon-button-lg']) {
      expect(block(name)).toMatch(/\.isu-icon-button-icon > svg:not\(\[width\]\) \{\s*width:/);
    }
  });

  it('native checkbox and radio use the brand color', () => {
    expect(block('isu-checkbox')).toContain('accent-color: var(--isu-primary);');
    expect(block('isu-radio')).toContain('accent-color: var(--isu-primary);');
  });
});

describe('primary color in light theme', () => {
  const light = [...tokensCss.matchAll(/:root \{([^}]*)\}/g)].map((m) => m[1]).join('');
  const token = (name) => light.match(new RegExp(`--${name}: ([^;]+);`))?.[1];
  const channels = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  const luminance = (rgb) => {
    const [r, g, b] = rgb.map((value) => value / 255)
      .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrastWithWhite = (rgb) => 1.05 / (luminance(rgb) + 0.05);

  it.each(['isu-primary-solid', 'isu-primary-solid-hover'])('--%s meets AA with white text', (name) => {
    expect(contrastWithWhite(channels(token(name)))).toBeGreaterThanOrEqual(4.5);
  });

  it('--isu-primary-text derives from --isu-primary and meets AA on white', () => {
    const share = token('isu-primary-text').match(/^color-mix\(in srgb, var\(--isu-primary\) (\d+)%, black\)$/)?.[1];
    expect(share).toBeDefined();
    const mixed = channels(token('isu-primary')).map((value) => value * share / 100);
    expect(contrastWithWhite(mixed)).toBeGreaterThanOrEqual(4.5);
  });

  it('no class uses --isu-primary itself as a text color', () => {
    expect(css).not.toMatch(/(?<![-\w])color: var\(--isu-primary[,)]/);
    expect(css).not.toMatch(/text-\(--isu-primary\)/);
  });
});

describe('status and muted text', () => {
  const themeTokens = (pattern) => [...tokensCss.matchAll(pattern)].map((m) => m[1]).join('');
  const themes = {
    light: themeTokens(/:root \{([^}]*)\}/g),
    dark: themeTokens(/\[data-theme="dark"\] \{([^}]*)\}/g),
  };
  const hexToRgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  const mix = (top, bottom, share) => top.map((value, i) => value * share + bottom[i] * (1 - share));

  // Resolves the forms the tokens use: hex, var(--x), color-mix(… N%, white), rgba().
  function color(theme, name, surface) {
    const value = themes[theme].match(new RegExp(`--${name}: ([^;]+);`))[1];
    const alias = value.match(/^var\(--([\w-]+)\)$/);
    if (alias) return color(theme, alias[1], surface);
    const mixed = value.match(/^color-mix\(in srgb, var\(--([\w-]+)\) (\d+)%, white\)$/);
    if (mixed) return mix(color(theme, mixed[1], surface), [255, 255, 255], mixed[2] / 100);
    const rgba = value.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/);
    if (rgba) return mix(rgba.slice(1, 4).map(Number), surface, Number(rgba[4]));
    return hexToRgb(value);
  }

  const luminance = (rgb) => {
    const [r, g, b] = rgb.map((value) => value / 255)
      .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (high + 0.05) / (low + 0.05);
  };

  // Tailwind scans this file too: a surface name written out here would ship as a class.
  const cases = ['light', 'dark'].flatMap((theme) => ['primary', 'secondary', 'tertiary']
    .map((surface) => [theme, `bg-${surface}`]));

  it.each(cases)('%s theme on --%s: status text meets AA, also in an alert description', (theme, surface) => {
    const base = color(theme, surface);
    for (const status of ['success', 'warning', 'error', 'info']) {
      const text = color(theme, `${status}-text`, base);
      const tint = color(theme, `${status}-bg`, base);
      expect(contrast(text, base), `${status} on surface`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(text, tint), `${status} on tint`).toBeGreaterThanOrEqual(4.5);
      // isu-alert-description has opacity 0.9.
      expect(contrast(mix(text, tint, 0.9), tint), `${status} description`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(cases)('%s theme on --%s: --text-muted meets AA', (theme, surface) => {
    expect(contrast(color(theme, 'text-muted'), color(theme, surface))).toBeGreaterThanOrEqual(4.5);
  });

  it('only icons use the plain status colors', () => {
    const offenders = utilityBlocks()
      .filter(({ body }) => /(?<![-\w])color: var\(--(?:success|warning|error|info)\)/.test(body))
      .map(({ name }) => name);
    // isu-form-error uses --error in dark theme only, where it meets AA.
    expect(offenders.sort()).toEqual(['isu-form-error', 'isu-icon-button-danger', 'isu-rating', 'isu-rating-star-filled']);
  });

  it.each(['light', 'dark'])('%s theme: white text meets AA on every solid fill', (theme) => {
    const fills = [...themes.light.matchAll(/--([\w-]+-solid(?:-hover)?):/g)].map((m) => m[1]);
    expect(fills.length).toBeGreaterThanOrEqual(9);
    const low = fills.filter((name) => contrast([255, 255, 255], color(theme, name)) < 4.5);
    expect(low).toEqual([]);
  });

  it('no rule puts white text on a plain status color', () => {
    const rules = [...css.matchAll(/(?:^|[;{}])([^;{}]*)\{([^{}]*)/g)].map((m) => m[2]);
    const offenders = rules.filter((body) =>
      /background-color: var\(--(?:success|warning|error|info)\)/.test(body) && /(?<![\w-])color: white/.test(body));
    expect(offenders).toEqual([]);
    for (const name of ['isu-button-success', 'isu-button-warning', 'isu-fab-success', 'isu-fab-error']) {
      expect(utilityBlocks().find((b) => b.name === name).body).toMatch(/background-color: var\(--\w+-solid\)/);
    }
    // The colored feedback icons would disappear on a toast of the same color.
    for (const variant of ['success', 'error', 'info', 'warning']) {
      expect(utilityBlocks().find((b) => b.name === `isu-toast-${variant}`).body)
        .toMatch(/\.isu-feedback-icon \{\s*color: white;/);
    }
  });

  it.each(cases)('%s theme on --%s: --text-tertiary meets AA', (theme, surface) => {
    expect(contrast(color(theme, 'text-tertiary'), color(theme, surface))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(cases)('%s theme on --%s: tags and the selected chip meet AA', (theme, surface) => {
    const base = color(theme, surface);
    const tags = utilityBlocks().filter(({ name }) => /^isu-tag-/.test(name));
    expect(tags).toHaveLength(7);
    for (const { name, body } of tags) {
      const [lightRule, darkRule] = body.split("[data-theme='dark'] &");
      const rule = theme === 'light' ? lightRule : darkRule;
      const text = hexToRgb(rule.match(/(?<![\w-])color: (#[0-9a-f]{6})/)[1]);
      const fill = theme === 'light'
        ? hexToRgb(rule.match(/background-color: (#[0-9a-f]{6})/)[1])
        : mix(rule.match(/rgb\((\d+) (\d+) (\d+)/).slice(1).map(Number), base, 0.2);
      expect(contrast(text, fill), name).toBeGreaterThanOrEqual(4.5);
    }
    // Light --isu-primary-text is 80% of the brand color mixed with black.
    const primary = theme === 'light' ? hexToRgb('#007fff') : color('dark', 'isu-primary');
    const text = theme === 'light' ? mix(primary, [0, 0, 0], 0.8) : primary;
    expect(contrast(text, mix(primary, base, 0.08))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['light', 'dark'])('%s theme: chart colors reach 3:1 on a card', (theme) => {
    const card = color(theme, `bg-${theme === 'light' ? 'primary' : 'tertiary'}`);
    for (let i = 1; i <= 6; i += 1) {
      expect(contrast(color(theme, `isu-chart-${i}`), card), `chart ${i}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('hero text meets AA where a white photo meets the lightest part of the overlay', () => {
    const { body } = utilityBlocks().find((b) => b.name === 'isu-hero');
    const [r, g, b, alpha] = body.match(/rgb\(29 78 216 \/ [\d.]+/)[0].match(/[\d.]+/g).map(Number);
    const texts = [...body.matchAll(/--text-[\w-]+: (#[0-9a-f]{6})/g)].map((m) => m[1]);
    expect(texts).toHaveLength(4);
    for (const text of texts) {
      expect(contrast(hexToRgb(text), mix([r, g, b], [255, 255, 255], alpha))).toBeGreaterThanOrEqual(4.5);
    }
  });
});
