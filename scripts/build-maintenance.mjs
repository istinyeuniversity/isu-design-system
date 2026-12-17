#!/usr/bin/env node
// Builds dist/maintenance.html: a single, self-contained HTML file apps serve
// while they are down or rebuilding. The source page references its fonts by
// relative URL and leaves a placeholder for the logo; this script inlines both
// so the built page makes no network requests at all.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(repoRoot, 'src/maintenance');
const logoPath = join(repoRoot, 'src/assets/logos/tr/logo-white.svg');
const outFile = join(repoRoot, 'dist/maintenance.html');

const LOGO_PLACEHOLDER = '<!-- @isu-maintenance:logo -->';
// The logo artwork sits inside a large empty margin; crop to the mark itself.
const LOGO_VIEWBOX = '92 46 512 134';

function inlineFonts(html) {
  return html.replace(/url\((fonts\/[\w.-]+\.woff2)\)/g, (_, relPath) => {
    const data = readFileSync(join(sourceDir, relPath)).toString('base64');
    return `url(data:font/woff2;base64,${data})`;
  });
}

function buildLogo() {
  const svg = readFileSync(logoPath, 'utf8');
  const body = svg.slice(svg.indexOf('<svg'));
  return body
    .replace(
      /<svg[^>]*>/,
      `<svg class="isu-maintenance-logo" xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEWBOX}" role="img" aria-label="İstinye Üniversitesi">`,
    )
    // Wordmark follows the text color (light/dark), the mark follows the brand color.
    .replaceAll('fill="#101820"', 'fill="currentColor"')
    .replaceAll('fill="#0080BB"', 'fill="var(--m-brand)"')
    .replace(/\s+/g, ' ')
    .trim();
}

const source = readFileSync(join(sourceDir, 'maintenance.html'), 'utf8');
if (!source.includes(LOGO_PLACEHOLDER)) {
  throw new Error(`Logo placeholder ${LOGO_PLACEHOLDER} not found in src/maintenance/maintenance.html`);
}

const html = inlineFonts(source).replace(LOGO_PLACEHOLDER, buildLogo());
if (/url\(fonts\//.test(html)) {
  throw new Error('A font reference was not inlined');
}

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, html);
console.log(`maintenance page → ${outFile.replace(`${repoRoot}/`, '')} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
