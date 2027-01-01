// @vitest-environment node
//
// When auto-init runs, checked on real page loads: each test loads a page in
// its own jsdom window, with the bundle and the app code as separate scripts.
import { build } from 'esbuild';
import { JSDOM, requestInterceptor, VirtualConsole } from 'jsdom';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

const MARKUP = '<div data-isu-copy-link data-url="http://localhost/x"></div>';
const ISU_DEFER = '<script src="/isu.js" defer></script>';
const APP_DEFER = '<script src="/app.js" defer></script>';
const CONFIGURE = "ISU.configure({ locale: 'tr' });";
const LABEL = "document.querySelector('.isu-copy-link button')?.getAttribute('aria-label')";

let isuJs;
let bundledApp;
let openPage;

async function bundle(options) {
  const result = await build({ bundle: true, format: 'iife', write: false, ...options });
  return result.outputFiles[0].text;
}

beforeAll(async () => {
  isuJs = await bundle({ entryPoints: ['src/js/index.js'], globalName: 'ISU' });
  // Module evaluation order is kept by the bundle: the library first, then the
  // statements after the import. A deferred script and a module script run at
  // the same point of the page load.
  bundledApp = await bundle({
    stdin: {
      contents: "import { configure } from './src/js/index.js'; configure({ locale: 'tr' });",
      resolveDir: process.cwd(),
    },
  });
});

afterEach(() => openPage?.window.close());

function scripts(files) {
  return requestInterceptor(request => {
    const { origin, pathname } = new URL(request.url);
    if (origin !== 'http://localhost' || !Object.hasOwn(files, pathname)) {
      return new Response(null, { status: 404 });
    }
    return new Response(files[pathname], { headers: { 'Content-Type': 'text/javascript' } });
  });
}

// Browsers run deferred and module scripts while readyState is `interactive`;
// jsdom runs them while it is still `loading`.
function emulateDeferredReadyState({ Document }) {
  const { get } = Object.getOwnPropertyDescriptor(Document.prototype, 'readyState');
  Object.defineProperty(Document.prototype, 'readyState', {
    configurable: true,
    get() {
      const state = get.call(this);
      return state === 'loading' && this.currentScript?.defer ? 'interactive' : state;
    },
  });
}

function open({ head = '', body = MARKUP, app = '', files = {}, navigationTiming = true }) {
  const virtualConsole = new VirtualConsole();
  const errors = [];
  virtualConsole.on('jsdomError', (error) => errors.push(error));
  openPage = new JSDOM(`<!DOCTYPE html><html><head>${head}</head><body>${body}</body></html>`, {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    resources: { interceptors: [scripts({ '/isu.js': isuJs, '/app.js': app, ...files })] },
    virtualConsole,
    beforeParse(window) {
      emulateDeferredReadyState(window);
      window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      if (!navigationTiming) return;
      // jsdom has no navigation timing entry; browsers set this field right
      // before they dispatch DOMContentLoaded.
      const entry = { domContentLoadedEventStart: 0 };
      window.addEventListener('DOMContentLoaded', () => { entry.domContentLoadedEventStart = 1; }, { capture: true });
      window.performance.getEntriesByType = (type) => (type === 'navigation' ? [entry] : []);
    },
  });
  const { window } = openPage;
  return { window, errors, label: () => window.eval(LABEL) };
}

const event = (target, name) => new Promise((resolve) => { target.addEventListener(name, resolve, { once: true }); });
const nextTask = (window) => new Promise((resolve) => { window.setTimeout(resolve, 10); });

function inject(window, src, onload) {
  const script = window.document.createElement('script');
  script.src = src;
  script.async = true;
  if (onload) script.onload = onload;
  window.document.head.append(script);
  return event(script, 'load');
}

describe('auto-init during page load', () => {
  it('applies configure() from a later deferred script', async () => {
    const page = open({ head: ISU_DEFER + APP_DEFER, app: CONFIGURE });
    await event(page.window, 'load');
    expect(page.label()).toMatch(/^Kopyala: /);
    expect(page.errors).toEqual([]);
  });

  it('applies configure() called right after the import', async () => {
    const page = open({ head: APP_DEFER, app: bundledApp });
    await event(page.window, 'load');
    expect(page.label()).toMatch(/^Kopyala: /);
    expect(page.errors).toEqual([]);
  });

  it('applies configure() from an inline script after a blocking isu.js', async () => {
    const page = open({ head: `<script src="/isu.js"></script><script>${CONFIGURE}</script>` });
    await event(page.window, 'load');
    expect(page.label()).toMatch(/^Kopyala: /);
  });

  it('has upgraded the markup before every DOMContentLoaded listener of the app', async () => {
    const listen = (name) => `document.addEventListener('DOMContentLoaded', () => { window.${name} = ${LABEL}; });`;
    const page = open({
      head: `<script>${listen('early')}</script>${ISU_DEFER}${APP_DEFER}`,
      app: listen('late'),
    });
    await event(page.window, 'load');
    expect(page.window.early).toMatch(/^Copy: /);
    expect(page.window.late).toMatch(/^Copy: /);
  });

  it('upgrades once when the app calls ISU.init() early', async () => {
    const page = open({
      head: ISU_DEFER + APP_DEFER,
      app: `${CONFIGURE} ISU.init(document); window.first = document.querySelector('.isu-copy-link');`,
    });
    await event(page.window, 'load');
    await nextTask(page.window);
    const links = page.window.document.querySelectorAll('.isu-copy-link');
    expect(links).toHaveLength(1);
    expect(links[0]).toBe(page.window.first);
    expect(page.label()).toMatch(/^Kopyala: /);
  });

  it('still initializes without navigation timing', async () => {
    const page = open({ head: ISU_DEFER + APP_DEFER, app: CONFIGURE, navigationTiming: false });
    await event(page.window, 'load');
    expect(page.label()).toMatch(/^Kopyala: /);
  });
});

describe('auto-init after DOMContentLoaded', () => {
  it('does not wait for load while the page is still interactive', async () => {
    const page = open({});
    await event(page.window, 'load');
    // As if a slow image were still loading: no further page event will come.
    Object.defineProperty(page.window.document, 'readyState', { value: 'interactive' });

    await inject(page.window, '/isu.js', () => page.window.eval(CONFIGURE));
    await nextTask(page.window);
    expect(page.label()).toMatch(/^Kopyala: /);
  });

  it('applies configure() from the onload handler of an injected script', async () => {
    const page = open({});
    await event(page.window, 'load');
    await inject(page.window, '/isu.js', () => page.window.eval(CONFIGURE));
    await nextTask(page.window);
    expect(page.window.document.readyState).toBe('complete');
    expect(page.label()).toMatch(/^Kopyala: /);
  });

  it('initializes at load at the latest when it cannot tell that DOMContentLoaded has passed', async () => {
    const page = open({ navigationTiming: false });
    await event(page.window.document, 'DOMContentLoaded');
    const loaded = event(page.window, 'load');
    await inject(page.window, '/isu.js');
    await loaded;
    expect(page.label()).toMatch(/^Copy: /);
  });
});
