#!/usr/bin/env node
// Emits TypeScript declarations for the vanilla JS API from its JSDoc
// (tsconfig.types.json → dist/types).
//
// `require('isu-design-system')` loads the IIFE bundle, which only sets
// `window.ISU` and exports nothing, so the CommonJS declaration is empty on
// purpose: CommonJS consumers use the `window.ISU` global.

import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(repoRoot, 'dist/types');

rmSync(outDir, { recursive: true, force: true });
execFileSync(process.execPath, [join(repoRoot, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.types.json'], {
  cwd: repoRoot,
  stdio: 'inherit',
});

writeFileSync(
  join(outDir, 'js/index.d.cts'),
  '// The CommonJS entry is the IIFE bundle: it defines `window.ISU` and exports nothing.\n' +
    '// Import the package as ESM (`import { createButton } from \'isu-design-system\'`) for typed exports.\n' +
    'export {};\n',
);
console.log('types → dist/types');
