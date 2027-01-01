#!/usr/bin/env node
// Packs the library with `npm pack`, installs the tarball into a throwaway
// project and imports every public JS entry with Node's own ESM resolver.
// Check the package without installing dependencies in the consumer.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const workDir = mkdtempSync(join(tmpdir(), 'isu-pack-'));
const consumerDir = join(workDir, 'consumer');
const consumerModules = join(consumerDir, 'node_modules');

function importEntry(specifier, check) {
  const script = `const m = await import(${JSON.stringify(specifier)});\n${check}`;
  try {
    execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: consumerDir,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    console.log(`  ok   ${specifier}`);
  } catch (error) {
    console.error(`  FAIL ${specifier}\n${error.stderr?.toString() || error.message}`);
    process.exitCode = 1;
  }
}

// Resolve the public CSS export from the tarball, using the project's Tailwind v4 CLI.
function checkControlUtilities() {
  symlinkSync(join(repoRoot, 'node_modules/tailwindcss'), join(consumerModules, 'tailwindcss'), 'junction');
  writeFileSync(join(consumerDir, 'layout.css'), `
    @import "tailwindcss/theme.css" layer(theme);
    @import "tailwindcss/utilities.css" layer(utilities) source(none);
    @reference "isu-design-system/control-sizes.css";
    @source inline("isu-control-md lg:pointer-fine:isu-control-xs");
  `);
  const output = execFileSync(process.execPath, [
    join(repoRoot, 'node_modules/@tailwindcss/cli/dist/index.mjs'), '-i', 'layout.css',
  ], { cwd: consumerDir, encoding: 'utf8' });
  if (!output.includes('.isu-control-md') || !output.includes('lg\\:pointer-fine\\:isu-control-xs') ||
      !output.includes('64rem') || !output.includes('pointer: fine') ||
      !output.includes('--isu-control-height: 1.75rem') || !output.includes('--isu-control-height: 2.75rem') ||
      /\.isu-(button|pagination|control-xl)|@font-face|fonts\.googleapis/.test(output)) {
    throw new Error('Expected only the requested control utilities and responsive variants in layout.css');
  }
  console.log('  ok   isu-design-system/control-sizes.css (Tailwind v4 @reference)');
}

// Compiles a consumer TypeScript file against the unpacked package, so the
// published `types` conditions and the JSDoc-generated declarations are
// checked the way an app sees them. `@ts-expect-error` lines must fail.
function checkTypes() {
  const typesDir = join(consumerDir, 'types-check');
  mkdirSync(typesDir, { recursive: true });
  writeFileSync(join(typesDir, 'consumer.ts'), `
import ISU, { createPopover, toast, createDateRangePicker, createButton, createDataTable, createPagination, configure, setTheme, toggleTheme, onThemeChange } from 'isu-design-system';
import { createModal } from 'isu-design-system/src/components/Modal.js';
import type { ButtonOptions } from 'isu-design-system/src/components/Button.js';
import { initTheme, getTheme as getThemeOnly } from 'isu-design-system/src/js/theme.js';

const popover = createPopover({ trigger: 'Help', content: document.createElement('form'), placement: 'top-end' });
popover.toggle();
if (popover.isOpen()) popover.close();
// @ts-expect-error only anchored placements are allowed
ISU.createPopover({ placement: 'middle' });
configure({ toast: { maxVisible: 2, position: 'top-left' } });
const dismiss: () => void = toast.success('Saved', { duration: 0 });
dismiss();
ISU.toast.clear();
// @ts-expect-error unsupported position
configure({ toast: { position: 'middle' } });
// @ts-expect-error messages must be strings
toast.info(42);
const range = createDateRangePicker({ startName: 'from', endName: 'to' });
range.setValue({ start: '2026-12-01', end: '2026-12-15' });
range.getValue()?.end.getDate();
// @ts-expect-error a partial range cannot be committed
range.setValue({ start: new Date() });
const size: ButtonOptions['size'] = 'sm';
const button: HTMLButtonElement = createButton({ label: 'Save', variant: 'primary', size });
createPagination({ total: 12, size });
// @ts-expect-error grouped controls use a root class
ISU.createFilterToolbar({ size });
const table = createDataTable<{ id: number; name: string }>({
  columns: [{ key: 'name', label: 'Name', sortable: true }],
  rows: [{ id: 1, name: 'Ada' }],
  onRowContextMenu(row, id, event) { row.name.toUpperCase(); id.toUpperCase(); event.preventDefault(); },
  onSelectionChange: (rows) => rows.map((r) => r.name.toUpperCase()),
});
table.setPage(2);
ISU.createTreeTable<{ id: number }>({
  showFolderIcons: true, toggleOnLabel: true, folderIcon: (row, { expanded }) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.dataset.state = expanded ? row.id.toFixed() : 'closed';
    return svg;
  },
  columns: [{ key: 'id', label: 'ID', render: row => row.id.toFixed() }],
}).expandAll();
ISU.createEditableTable({ columns: [{ key: 'n', label: 'N', editor: 'number' }] }).addRow({ n: 2 });
// @ts-expect-error arbitrary editor types are unsupported
ISU.createEditableTable({ columns: [{ key: 'n', label: 'N', editor: 'file' }] });
ISU.createEditableTable({ columns: [{ key: 'name', label: 'Name', editor: 'text', maxLength: 80 }], savedMessage: n => n.toString() });
const picker = ISU.createDualListbox({ value: [1] });
picker.setSourceFilter(item => item.label.startsWith('A'));
picker.setSourceFilter(null);
picker.setSourceItems([{ id: 1, label: 'Ada' }]);
picker.setSearch('source', picker.getSearch('target'));
// @ts-expect-error a search must name a valid side
picker.getSearch('both');
picker.clearSearch('source');
picker.focusSearch('target');
const ids: string[] = picker.getValue();
const toolbar = ISU.createFilterToolbar({ filters: [{ key: 'date', label: 'Date', formatValue: value => String(value) }],
  beforeClose: values => !!values.date });
toolbar.setValues({ date: '2027-01-01' }, { notify: false });
toolbar.clear({ notify: false });
ISU.createFileUpload({ validateFile: (file, accepted) => accepted.includes(file) ? 'Duplicate' : undefined });
ISU.createFilterToolbar({ onChange: values => Object.keys(values) }).setValues({ unit: ids });
const unread: number = ISU.createNotificationMenu({ viewAllHref: '/notifications', items: [{ id: 1, title: 'One' }] }).getUnreadCount();
const page: number = createPagination({ total: 5, size: 'xs' }).getPage();
// @ts-expect-error pagination follows the five control sizes
createPagination({ size: 'compact' });
configure({ locale: 'en', labels: { 'common.close': 'Close' } });
const modal: HTMLDivElement = createModal({ title: 'Hi' });
ISU.createAlert({ variant: 'success' });
ISU.init(document);
setTheme('system');
const applied: 'light' | 'dark' = toggleTheme();
initTheme();
const current: 'light' | 'dark' = getThemeOnly();
const stop: () => void = onThemeChange(({ theme, preference }) => [theme.toUpperCase(), preference]);

// @ts-expect-error unknown variant
createButton({ variant: 'nope' });
// @ts-expect-error unknown locale
configure({ locale: 'de' });
// @ts-expect-error factories take one options object
createButton('Save');
// @ts-expect-error unknown theme
setTheme('blue');
void [button, page, modal, applied, stop];
`);
  // Every public factory must have documented (JSDoc) parameter types.
  const componentTypes = join(consumerModules, 'isu-design-system/dist/types/components');
  const untyped = readdirSync(componentTypes)
    .flatMap((file) => readFileSync(join(componentTypes, file), 'utf8').split('\n')
      .filter((line) => /^export (declare )?function /.test(line) && /\bany\b/.test(line))
      .map((line) => `${file}: ${line.trim()}`));
  if (untyped.length) {
    console.error(`  FAIL factories with untyped parameters (add JSDoc):\n    ${untyped.join('\n    ')}`);
    process.exitCode = 1;
  }

  for (const [label, module, moduleResolution] of [['NodeNext', 'NodeNext', 'NodeNext'], ['bundler', 'ESNext', 'Bundler']]) {
    writeFileSync(join(typesDir, 'tsconfig.json'), JSON.stringify({
      compilerOptions: {
        target: 'ES2020', module, moduleResolution, lib: ['ES2020', 'DOM'],
        strict: true, noEmit: true, skipLibCheck: false, types: [],
      },
      files: ['consumer.ts'],
    }));
    try {
      execFileSync(process.execPath, [join(repoRoot, 'node_modules/typescript/bin/tsc'), '-p', typesDir], {
        cwd: consumerDir,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      console.log(`  ok   isu-design-system types (${label})`);
    } catch (error) {
      console.error(`  FAIL isu-design-system types (${label})\n${error.stdout?.toString() || ''}${error.stderr?.toString() || error.message}`);
      process.exitCode = 1;
    }
  }
}

try {
  const packOutput = execFileSync('npm', ['pack', '--json', '--pack-destination', workDir], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const [{ filename, files }] = JSON.parse(packOutput);

  const leaked = files.map((f) => f.path).filter((p) => /^dist\/.*\.(test|stories)\./.test(p));
  if (leaked.length) {
    console.error(`FAIL test/story files are shipped in dist:\n  ${leaked.join('\n  ')}`);
    process.exitCode = 1;
  }

  if (!files.some((f) => f.path === 'dist/isu-theme.js')) {
    console.error('FAIL dist/isu-theme.js is missing from the tarball');
    process.exitCode = 1;
  }

  const sharedPages = ['503.html', 'maintenance.html', '404.html', '403.html', '500.html'].map((file) => `dist/${file}`);
  for (const page of sharedPages) {
    if (!files.some((f) => f.path === page)) {
      console.error(`FAIL ${page} is missing from the tarball`);
      process.exitCode = 1;
    }
  }

  const pkgDir = join(consumerModules, 'isu-design-system');
  mkdirSync(pkgDir, { recursive: true });
  execFileSync('tar', ['-xzf', join(workDir, filename), '-C', pkgDir, '--strip-components=1']);

  const { version } = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));
  for (const file of ['dist/isu.js', 'dist/isu.esm.js']) {
    const bundle = readFileSync(join(pkgDir, file), 'utf8');
    if (!bundle.startsWith(`/*! isu-design-system v${version} | MIT */`)) {
      throw new Error(`Stale ${file} in ${filename}. Rebuild for version ${version}.`);
    }
  }

  // Every isu-* class defined in the CSS source must ship. Tailwind drops an
  // @utility that no scanned file names literally (e.g. `isu-heading-${level}`).
  const shippedCss = readFileSync(join(pkgDir, 'dist/isu.css'), 'utf8');
  const missingClasses = ['src/css/isu.css', 'src/css/custom-utilities.css']
    .flatMap((file) => [...readFileSync(join(repoRoot, file), 'utf8').matchAll(/@utility\s+(isu-[\w-]+)/g)].map((m) => m[1]))
    .filter((name) => !new RegExp(`\\.${name}(?![\\w-])`).test(shippedCss));
  if (missingClasses.length) {
    console.error(`FAIL isu-* classes defined in src/css but missing from dist/isu.css:\n  ${missingClasses.join('\n  ')}`);
    process.exitCode = 1;
  } else {
    console.log('  ok   every isu-* utility ships in dist/isu.css');
  }
  writeFileSync(join(consumerDir, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));

  const css = readFileSync(join(pkgDir, 'dist/isu.css'), 'utf8');
  const layoutClasses = [
    'isu-form-grid', 'isu-form-grid-2', 'isu-form-grid-3', 'isu-form-grid-4',
    ...['xs', 'sm', 'md', 'lg', 'xl', 'full'].map(size => 'isu-width-' + size),
  ];
  for (const name of layoutClasses) {
    if (!new RegExp('\\.' + name + '(?=[,{])').test(css)) {
      throw new Error('Missing layout class in packaged CSS: ' + name);
    }
  }

  for (const page of sharedPages) {
    const pagePath = join(pkgDir, page);
    if (!existsSync(pagePath)) continue;
    // Shown while the app is down or failing: it must not load anything from the network.
    const external = readFileSync(pagePath, 'utf8').match(/(?:src|href)=["']?https?:|url\(["']?https?:|@import/g);
    if (external) {
      console.error(`FAIL ${page} references external resources: ${external.join(', ')}`);
      process.exitCode = 1;
    } else {
      console.log(`  ok   ${page} (self-contained)`);
    }
  }

  // `npx isu-design-system agents` in a project without the package installed.
  const agentsProject = join(workDir, 'agents-project');
  mkdirSync(agentsProject);
  try {
    const bin = join(pkgDir, 'bin/isu-design-system.mjs');
    execFileSync(process.execPath, [bin, 'agents'], { cwd: agentsProject, stdio: 'pipe' });
    execFileSync(process.execPath, [bin, 'agents', '--check'], { cwd: agentsProject, stdio: 'pipe' });
    if (!existsSync(join(agentsProject, '.agents/skills/isu-design-system/classes.md'))) throw new Error('guide pages were not copied');
    console.log('  ok   npx isu-design-system agents');
  } catch (error) {
    console.error(`  FAIL npx isu-design-system agents\n${error.stderr?.toString() || error.message}`);
    process.exitCode = 1;
  }

  checkControlUtilities();
  console.log('Type declarations of the vanilla entry:');
  checkTypes();

  importEntry('isu-design-system', "for (const k of ['createModal', 'createButton', 'createTable']) if (typeof m[k] !== 'function' || m[k] !== m.default?.[k]) throw new Error(k + ' missing');");
  importEntry('isu-design-system/src/js/theme.js', "for (const k of ['initTheme', 'getTheme', 'setTheme', 'toggleTheme', 'onThemeChange', 'getThemeScript']) if (typeof m[k] !== 'function') throw new Error(k + ' missing');");
  importEntry('isu-design-system/tailwind-preset.js', "if (!m.default?.theme?.extend?.colors?.primary) throw new Error('Missing preset colors');");
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

if (process.exitCode) {
  console.error('\nPackage smoke test failed.');
} else {
  console.log('\nPackage smoke test passed.');
}
