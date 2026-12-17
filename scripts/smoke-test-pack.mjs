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
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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

  if (!files.some((f) => f.path === 'dist/maintenance.html')) {
    console.error('FAIL dist/maintenance.html is missing from the tarball');
    process.exitCode = 1;
  }

  const pkgDir = join(consumerModules, 'isu-design-system');
  mkdirSync(pkgDir, { recursive: true });
  execFileSync('tar', ['-xzf', join(workDir, filename), '-C', pkgDir, '--strip-components=1']);
  writeFileSync(join(consumerDir, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));

  const maintenancePath = join(pkgDir, 'dist/maintenance.html');
  if (existsSync(maintenancePath)) {
    // Shown while the app is down: it must not load anything from the network.
    const external = readFileSync(maintenancePath, 'utf8').match(/(?:src|href)=["']?https?:|url\(["']?https?:|@import/g);
    if (external) {
      console.error(`FAIL dist/maintenance.html references external resources: ${external.join(', ')}`);
      process.exitCode = 1;
    } else {
      console.log('  ok   dist/maintenance.html (self-contained)');
    }
  }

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
