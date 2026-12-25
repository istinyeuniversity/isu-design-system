// Light / dark theme switching for the whole app.
//
// The CSS reacts to `data-theme` on <html> (`"dark"` = dark, anything else =
// light). This module only manages that attribute: it remembers the user's
// choice in localStorage, follows the operating system when the choice is
// "system", keeps tabs of the same origin in sync and announces changes.
//
// Without a saved choice nothing changes: the theme comes from the server's
// `<html data-theme>` (missing = light). `data-theme="system"` on <html> opts
// into following the OS.

/** @typedef {'light' | 'dark'} Theme */
/** @typedef {'light' | 'dark' | 'system'} ThemePreference */

/**
 * @typedef {object} ThemeChangeDetail
 * @property {Theme} theme The theme now applied (`data-theme` on <html>).
 * @property {ThemePreference} preference What the user chose; `'system'` follows the OS.
 */

const STORAGE_KEY = 'isu-theme';
const PREFERENCE_ATTR = 'data-isu-theme-preference';
const SWITCHING_ATTR = 'data-isu-theme-switching';
const CHANGE_EVENT = 'isu:themechange';
const DARK_QUERY = '(prefers-color-scheme: dark)';
const PREFERENCES = { light: 'light', dark: 'dark', system: 'system' };

/**
 * Applies the saved theme to <html>. Self-contained on purpose (no outer
 * references): `getThemeScript()` inlines its source into a <head> script,
 * and `dist/isu-theme.js` runs it before the first paint.
 * @returns {void}
 */
export function applyStoredTheme() {
  try {
    var root = document.documentElement;
    var stored = null;
    try { stored = window.localStorage.getItem('isu-theme'); } catch (e) { /* storage blocked */ }
    var pref = stored || root.getAttribute('data-isu-theme-preference') || root.getAttribute('data-theme');
    if (pref !== 'dark' && pref !== 'system') pref = 'light';
    var dark = pref === 'dark' || (pref === 'system' && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.setAttribute('data-isu-theme-preference', pref);
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
  } catch (e) { /* never break the page over a theme */ }
}

function hasDocument() {
  return typeof document !== 'undefined' && Boolean(document.documentElement);
}

function systemIsDark() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia(DARK_QUERY).matches;
}

function resolve(preference) {
  if (preference === 'system') return systemIsDark() ? 'dark' : 'light';
  return preference;
}

function readStorage() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch (_) {
    return null;
  }
}

function writeStorage(preference) {
  try {
    window.localStorage.setItem(STORAGE_KEY, preference);
  } catch (_) {
    // Private mode / blocked storage: the theme still applies for this page.
  }
}

/**
 * Writes the preference and the resolved theme to <html> and fires
 * `isu:themechange` on `document` when the applied theme or preference changed.
 *
 * The whole page changes in one frame: isu.css turns transitions off while
 * `data-isu-theme-switching` is on <html>. Reading `offsetHeight` makes the
 * browser compute the new colors before the attribute is removed, so nothing
 * is left to animate. Listeners run inside, so their DOM changes are covered.
 * @param {ThemePreference} preference
 */
function apply(preference) {
  const root = document.documentElement;
  const theme = resolve(preference);
  const changed = root.getAttribute('data-theme') !== theme
    || root.getAttribute(PREFERENCE_ATTR) !== preference;
  if (!changed) return;

  root.setAttribute(SWITCHING_ATTR, '');
  root.setAttribute(PREFERENCE_ATTR, preference);
  root.setAttribute('data-theme', theme);
  /** @type {ThemeChangeDetail} */
  const detail = { theme, preference };
  document.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail }));
  void root.offsetHeight;
  root.removeAttribute(SWITCHING_ATTR);
}

let initialized = false;

/**
 * Applies the saved theme and starts following OS changes (for `'system'`) and
 * other tabs. Runs automatically when the package loads in a browser; calling
 * it again does nothing.
 * @returns {void}
 */
export function initTheme() {
  if (initialized || !hasDocument()) return;
  initialized = true;
  applyStoredTheme();

  if (typeof window.matchMedia === 'function') {
    const media = window.matchMedia(DARK_QUERY);
    const onSystemChange = () => {
      if (getThemePreference() === 'system') apply('system');
    };
    if (typeof media.addEventListener === 'function') media.addEventListener('change', onSystemChange);
    else if (typeof media.addListener === 'function') media.addListener(onSystemChange);
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    const next = PREFERENCES[/** @type {keyof PREFERENCES} */ (event.newValue)];
    if (next) apply(/** @type {ThemePreference} */ (next));
  });
}

/**
 * The theme applied now.
 * @returns {Theme}
 */
export function getTheme() {
  if (!hasDocument()) return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/**
 * The user's choice: `'light'`, `'dark'` or `'system'` (follows the OS).
 * @returns {ThemePreference}
 */
export function getThemePreference() {
  if (!hasDocument()) return 'light';
  initTheme();
  const value = document.documentElement.getAttribute(PREFERENCE_ATTR) || readStorage();
  return /** @type {ThemePreference} */ (PREFERENCES[/** @type {keyof PREFERENCES} */ (value)] || getTheme());
}

/**
 * Switches the whole app to `theme` and remembers it for the next visit
 * (localStorage `isu-theme`, shared by every tab of the same origin).
 * @param {ThemePreference} theme `'system'` follows the operating system.
 * @returns {void}
 */
export function setTheme(theme) {
  const preference = PREFERENCES[/** @type {keyof PREFERENCES} */ (theme)];
  if (!preference) {
    console.warn(`[isu] setTheme: unknown theme "${theme}". Use 'light', 'dark' or 'system'.`);
    return;
  }
  if (!hasDocument()) return;
  initTheme();
  writeStorage(preference);
  apply(/** @type {ThemePreference} */ (preference));
}

/**
 * Switches between light and dark (from `'system'` too) and remembers it.
 * @returns {Theme} The theme now applied.
 */
export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  return getTheme();
}

/**
 * Calls `listener` after every theme change (also changes from the OS or
 * another tab). Same as listening for `isu:themechange` on `document`.
 * @param {(detail: ThemeChangeDetail) => void} listener
 * @returns {() => void} Stops listening.
 */
export function onThemeChange(listener) {
  if (!hasDocument()) return () => {};
  /** @param {Event} event */
  const handler = (event) => listener(/** @type {CustomEvent<ThemeChangeDetail>} */ (event).detail);
  document.addEventListener(CHANGE_EVENT, handler);
  return () => document.removeEventListener(CHANGE_EVENT, handler);
}

/**
 * Inline script source for the <head> that applies the saved theme before the
 * first paint (no light flash on dark pages). Same as `dist/isu-theme.js`, for
 * frameworks that render <head> themselves.
 * @returns {string}
 */
export function getThemeScript() {
  return `(${applyStoredTheme.toString()})();`;
}
