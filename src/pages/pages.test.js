import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { buildPages, ERROR_PAGES } from '../../scripts/build-pages.mjs';

const pages = buildPages();

/** Loads a built page with the given browser language and runs its script. */
function open(html, language) {
  return new JSDOM(html, {
    runScripts: 'dangerously',
    beforeParse(window) {
      Object.defineProperty(window.navigator, 'languages', { value: [language] });
    },
  }).window.document;
}

describe('shared pages', () => {
  it('builds maintenance, 404, 403 and 500', () => {
    expect(Object.keys(pages).sort()).toEqual(['403.html', '404.html', '500.html', '503.html', 'maintenance.html']);
  });

  it.each(Object.keys(pages))('%s is self-contained', (file) => {
    const html = pages[file];
    expect(html).not.toMatch(/(?:src|href)=["']?https?:|url\(["']?https?:|@import/);
    expect(html).not.toMatch(/url\(fonts\//);
    expect(html).toContain('url(data:font/woff2;base64,');
    expect(html).toContain('class="isu-page-logo"');
  });

  it.each(Object.keys(ERROR_PAGES))('%s.html follows the browser language', (code) => {
    const { tr, en } = ERROR_PAGES[code];

    const trDoc = open(pages[`${code}.html`], 'tr-TR');
    expect(trDoc.documentElement.lang).toBe('tr');
    expect(trDoc.title).toBe(tr.htmlTitle);
    expect(trDoc.querySelector('h1').textContent).toContain(tr.title);
    expect(trDoc.querySelector('h1').textContent).toContain(`Hata ${code}`);

    const enDoc = open(pages[`${code}.html`], 'en-US');
    expect(enDoc.documentElement.lang).toBe('en');
    expect(enDoc.title).toBe(en.htmlTitle);
    expect(enDoc.querySelector('h1').textContent).toContain(en.title);
    expect(enDoc.querySelector('.isu-error-page-description').textContent).toBe(en.description);
  });

  it('error pages link home and hide "back" when there is no history', () => {
    const doc = open(pages['404.html'], 'tr');
    expect(doc.querySelector('a[data-action="home"]').getAttribute('href')).toBe('/');
    expect(doc.querySelector('[data-action="back"]').hidden).toBe(true);

    const errorDoc = open(pages['500.html'], 'tr');
    const [primary] = errorDoc.querySelectorAll('.isu-error-page-actions > *');
    expect(primary.dataset.action).toBe('reload');
    expect(primary.classList.contains('isu-error-page-button-primary')).toBe(true);
  });

  it('maintenance.html (2.8 name) is the same page as 503.html', () => {
    expect(pages['maintenance.html']).toBe(pages['503.html']);
  });

  it('503 (maintenance) page follows the browser language', () => {
    const doc = open(pages['503.html'], 'en-GB');
    expect(doc.documentElement.lang).toBe('en');
    expect(doc.querySelector('h1').textContent).toBe("We'll be back shortly");
  });
});
