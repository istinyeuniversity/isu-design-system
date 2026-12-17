#!/usr/bin/env node
// Packs the library with `npm pack`, installs the tarball into a throwaway
// project and imports every public JS entry with Node's own ESM resolver.
// Catches packaging bugs that bundlers hide (extensionless imports, optional
// peer dependencies leaking into an entry, files missing from the tarball).
//
// Peer dependencies are symlinked from this repo's node_modules, so the check
// runs offline. `@jsonforms/*` is left out for the first pass on purpose:
// `isu-design-system/react` must load without it.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const workDir = mkdtempSync(join(tmpdir(), 'isu-pack-'));
const consumerDir = join(workDir, 'consumer');
const consumerModules = join(consumerDir, 'node_modules');

function linkFromRepo(name) {
  const target = join(repoRoot, 'node_modules', name);
  const link = join(consumerModules, name);
  mkdirSync(dirname(link), { recursive: true });
  symlinkSync(target, link, 'dir');
}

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

// Compiles a consumer TypeScript file against the unpacked package, so the
// published `types` conditions and the JSDoc-generated declarations are
// checked the way an app sees them. `@ts-expect-error` lines must fail.
function checkTypes() {
  const typesDir = join(consumerDir, 'types-check');
  mkdirSync(typesDir, { recursive: true });
  writeFileSync(join(typesDir, 'consumer.ts'), `
import ISU, { createButton, createDataTable, createPagination, configure } from 'isu-design-system';
import { createModal } from 'isu-design-system/src/components/Modal.js';

const button: HTMLButtonElement = createButton({ label: 'Save', variant: 'primary' });
const table = createDataTable<{ id: number; name: string }>({
  columns: [{ key: 'name', label: 'Name', sortable: true }],
  rows: [{ id: 1, name: 'Ada' }],
  onSelectionChange: (rows) => rows.map((r) => r.name.toUpperCase()),
});
table.setPage(2);
const page: number = createPagination({ total: 5 }).getPage();
configure({ locale: 'en', labels: { 'common.close': 'Close' } });
const modal: HTMLDivElement = createModal({ title: 'Hi' });
ISU.createAlert({ variant: 'success' });
ISU.init(document);

// @ts-expect-error unknown variant
createButton({ variant: 'nope' });
// @ts-expect-error unknown locale
configure({ locale: 'de' });
// @ts-expect-error factories take one options object
createButton('Save');
void [button, page, modal];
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
  writeFileSync(join(consumerDir, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));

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

  console.log('Type declarations of the vanilla entry:');
  checkTypes();

  ['react', 'react-dom'].forEach(linkFromRepo);

  console.log('Without @jsonforms/* installed:');
  importEntry('isu-design-system', "for (const k of ['createModal', 'createButton', 'createTable']) if (typeof m[k] !== 'function' || m[k] !== m.default?.[k]) throw new Error(k + ' missing');");
  importEntry(
    'isu-design-system/react',
    "if (typeof m.Alert !== 'function') throw new Error('Alert missing');\n" +
      "if ('isuRenderers' in m) throw new Error('react entry must not re-export JSON Forms');",
  );

  ['@jsonforms/core', '@jsonforms/react'].forEach(linkFromRepo);

  console.log('With @jsonforms/* installed:');
  importEntry('isu-design-system/jsonforms', "if (!Array.isArray(m.isuRenderers)) throw new Error('isuRenderers missing');");
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

if (process.exitCode) {
  console.error('\nPackage smoke test failed.');
} else {
  console.log('\nPackage smoke test passed.');
}
