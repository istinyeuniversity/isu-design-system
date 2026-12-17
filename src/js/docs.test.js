import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ISU from './index.js';
import * as react from '../react/index.ts';

// Keeps the agent guide shipped in the package (docs/agents) in step with
// the code: a new export without a catalog entry fails here.
const docsDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../docs/agents');
const read = (file) => readFileSync(join(docsDir, file), 'utf8');

describe('docs/agents', () => {
  it('lists every ISU export in the vanilla catalog', () => {
    const catalog = read('vanilla.md');
    expect(Object.keys(ISU).length).toBeGreaterThan(80);
    const missing = Object.keys(ISU).filter((key) => !catalog.includes(`\`${key}\``));
    expect(missing).toEqual([]);
  });

  it('lists every React component in react.md', () => {
    const guide = read('react.md');
    const components = Object.entries(react)
      .filter(([, value]) => typeof value === 'function' || typeof value === 'object')
      .map(([key]) => key);
    expect(components.length).toBeGreaterThan(10);
    const missing = components
      .filter((key) => !guide.includes(`\`${key}\``));
    expect(missing).toEqual([]);
  });

  it('uses only classes that exist in the CSS (classes.md)', () => {
    const cssDir = resolve(docsDir, '../../src/css');
    const css = ['isu.css', 'utilities.css', 'utilities.utilities.css']
      .map((file) => readFileSync(join(cssDir, file), 'utf8'))
      .join('\n');
    const defined = new Set([
      ...[...css.matchAll(/@utility (isu-[a-z0-9-]+)/g)].map((m) => m[1]),
      ...[...css.matchAll(/\.(isu-[a-z0-9-]+)/g)].map((m) => m[1]),
    ]);
    const used = new Set([...read('classes.md').matchAll(/(?<![\w-])(isu-[a-z0-9]+(?:-[a-z0-9]+)*)/g)].map((m) => m[1]));
    used.delete('isu-design-system');
    expect(used.size).toBeGreaterThan(100);
    expect([...used].filter((name) => !defined.has(name))).toEqual([]);
  });

  it('documents exactly the data-isu-* attributes isu.js handles (classes.md)', () => {
    const autoInit = readFileSync(resolve(docsDir, '../../src/js/auto-init.js'), 'utf8');
    const handled = new Set([...autoInit.matchAll(/data-isu-[a-z-]+/g)].map((m) => m[0]));
    handled.delete('data-isu-initialized');
    const documented = new Set([...read('classes.md').matchAll(/data-isu-[a-z-]+/g)].map((m) => m[0]));
    expect([...documented].filter((attr) => !handled.has(attr))).toEqual([]);
    expect([...handled].filter((attr) => !documented.has(attr))).toEqual([]);
  });

  it('has no broken relative links between guide pages', () => {
    const files = ['index.md', 'classes.md', 'react.md', 'vanilla.md', 'theming.md', 'pages.md'];
    const broken = files.flatMap((file) => [...read(file).matchAll(/\]\(([^)#:]+\.md)(#[^)]*)?\)/g)]
      .map((m) => m[1])
      .filter((target) => !existsSync(join(docsDir, target)))
      .map((target) => `${file} → ${target}`));
    expect(broken).toEqual([]);
  });
});

describe('docs/agents/classes.md examples', () => {
  it('render and get their behavior from isu.js', async () => {
    const { initAuto } = await import('./auto-init.js');
    const root = document.createElement('div');
    // Every ```html block under a ### heading of the guide, as an agent copies it.
    const blocks = read('classes.md').split(/^### /m).slice(1).flatMap((section) =>
      [...section.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]));
    blocks.forEach((html) => {
      const block = document.createElement('section');
      // Trusted: markup from the repository's own guide.
      block.innerHTML = html.replace(/<(link|script)\b[^>]*>(<\/script>)?/g, '');
      root.appendChild(block);
    });
    document.body.appendChild(root);
    initAuto(root);
    expect(root.querySelectorAll('section').length).toBeGreaterThan(30);
    expect(root.querySelector('.isu-date-picker .isu-date-picker-input')).not.toBeNull();
    expect(root.querySelectorAll('[data-isu-menu] [role="menuitem"]').length).toBeGreaterThan(1);
    expect(root.querySelector('[data-isu-sidebar] .isu-sidebar-group-trigger').getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.isu-copy-link-input')).not.toBeNull();
    expect(root.querySelector('.isu-tabs [role="tab"]')).not.toBeNull();
    root.remove();
  });
});
