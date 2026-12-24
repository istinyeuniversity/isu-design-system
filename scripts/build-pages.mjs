#!/usr/bin/env node
// Builds the shared pages apps serve on their own: dist/503.html (maintenance),
// dist/404.html, dist/403.html and dist/500.html, plus dist/maintenance.html,
// the 2.8 name of 503.html (deprecated, removed in 3.0). Each is a single,
// self-contained HTML file: pages.css, the fonts and favicon (as data: URIs)
// and the logo are inlined, so a page makes no network requests and works while the app
// it stands in for is down.

import { buildSync } from 'esbuild';
import { ACTION_TEXTS, ERROR_PAGES, MAINTENANCE } from '../src/pages/pages.js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(repoRoot, 'src/pages');
const logoPath = join(repoRoot, 'src/assets/logos/tr/logo-white.svg');
// The mark sits on a white plate so it stays readable on dark browser tabs.
const faviconPath = join(repoRoot, 'src/assets/logos/favicon.png');
const outDir = join(repoRoot, 'dist');

// Bundle only the shared theme initializer so pages also work during outages.
const themeScript = buildSync({
  stdin: { contents: "import { initTheme } from './src/js/theme.js'; initTheme();", resolveDir: repoRoot },
  bundle: true, minify: true, write: false,
}).outputFiles[0].text;

const BASE_MARKER = '/* @isu-page:base */';
const FAVICON_MARKER = '<!-- @isu-page:favicon -->';
const LOGO_MARKER = '<!-- @isu-page:logo -->';
const ACTIONS_MARKER = '<!-- @isu-page:actions -->';
const TEXTS_MARKER = '/* @isu-page:texts */ {}';
// The logo artwork sits inside a large empty margin; crop to the mark itself.
const LOGO_VIEWBOX = '92 46 512 134';

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  back: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  reload: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function read(file) {
  return readFileSync(join(sourceDir, file), 'utf8');
}

function replaceOnce(html, marker, value, page) {
  if (!html.includes(marker)) throw new Error(`${page}: marker ${marker} not found`);
  return html.replace(marker, () => value);
}

function inlineFonts(html) {
  return html.replace(/url\((fonts\/[\w.-]+\.woff2)\)/g, (_, relPath) => {
    const data = readFileSync(join(repoRoot, 'src/assets', relPath)).toString('base64');
    return `url(data:font/woff2;base64,${data})`;
  });
}

function buildLogo() {
  const svg = readFileSync(logoPath, 'utf8');
  const body = svg.slice(svg.indexOf('<svg'));
  return body
    .replace(
      /<svg[^>]*>/,
      `<svg class="isu-page-logo" xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEWBOX}" role="img" aria-label="İstinye Üniversitesi">`,
    )
    // Wordmark follows the text color (light/dark), the mark follows the brand color.
    .replaceAll('fill="#101820"', 'fill="currentColor"')
    .replaceAll('fill="#0080BB"', 'fill="var(--m-brand)"')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildFavicon() {
  const data = readFileSync(faviconPath).toString('base64');
  return `<link rel="icon" type="image/png" href="data:image/png;base64,${data}">`;
}

function finish(html, page) {
  let out = replaceOnce(html, BASE_MARKER, read('../css/generated/pages.css') + read('pages.css'), page);
  out = replaceOnce(out, '/* @isu-page:theme */', themeScript, page);
  out = replaceOnce(out, FAVICON_MARKER, buildFavicon(), page);
  out = replaceOnce(out, LOGO_MARKER, buildLogo(), page);
  out = inlineFonts(out);
  if (/url\(fonts\//.test(out)) throw new Error(`${page}: a font reference was not inlined`);
  if (/\{\{\w+\}\}|@isu-page:/.test(out)) throw new Error(`${page}: an unfilled template field is left`);
  return out;
}

function renderIcon(action) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[action]}</svg>`;
}

function renderAction(action, index) {
  const variant = index === 0 ? ' isu-error-page-button-primary' : '';
  const icon = renderIcon(action);
  const label = `<span data-i18n="${action}">${escapeHtml(ACTION_TEXTS.tr[action])}</span>`;
  // "home" is a real link so it works without JavaScript.
  return action === 'home'
    ? `<a class="isu-error-page-button${variant}" href="/" data-action="home">${icon}${label}</a>`
    : `<button type="button" class="isu-error-page-button${variant}" data-action="${action}">${icon}${label}</button>`;
}

function buildPage(code, template) {
  const page = `${code}.html`;
  const maintenance = code === '503';
  const config = maintenance ? MAINTENANCE : ERROR_PAGES[code];
  const kind = maintenance ? 'maintenance' : 'error';
  template = template.replace(/<!-- (maintenance|error) -->([^]*?)<!-- \/\1 -->/g,
    (_, section, content) => section === kind ? content : '');
  if (maintenance) {
    template = template.replaceAll('{{retrySeconds}}', '30').replace('{{reloadIcon}}', renderIcon('reload'));
  }
  const texts = {};
  for (const lang of ['tr', 'en']) {
    const codeLabel = lang === 'tr' ? `Hata ${code}:` : `Error ${code}:`;
    texts[lang] = maintenance ? config[lang] : { ...config[lang], codeLabel, ...ACTION_TEXTS[lang] };
  }

  // The Turkish text is in the markup; the script switches to English when the
  // browser language is not Turkish.
  let html = template.replace(/\{\{(\w+)\}\}/g, (match, key) =>
    key === 'code' ? String(code) : key in texts.tr ? escapeHtml(texts.tr[key]) : match,
  );
  if (!maintenance) html = replaceOnce(html, ACTIONS_MARKER, config.actions.map(renderAction).join('\n        '), page);
  // `<` is escaped so no text can close the script element.
  html = replaceOnce(html, TEXTS_MARKER, JSON.stringify(texts).replace(/</g, '\\u003c'), page);
  return finish(html, page);
}

/** @returns {Record<string, string>} file name → built HTML */
export function buildPages() {
  const template = read('page.html');
  const pages = {};
  for (const code of [...Object.keys(ERROR_PAGES), '503']) {
    pages[code + '.html'] = buildPage(code, template);
  }
  pages['maintenance.html'] = pages['503.html'];
  return pages;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(outDir, { recursive: true });
  for (const [file, html] of Object.entries(buildPages())) {
    writeFileSync(join(outDir, file), html);
    console.log(`page → dist/${file} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
  }
}
