import { initAuto } from './auto-init.js';

// `interactive` covers the time before and after DOMContentLoaded.
function domContentLoadedStarted() {
  const [entry] = typeof performance !== 'undefined' && performance.getEntriesByType
    ? performance.getEntriesByType('navigation')
    : [];
  return Boolean(/** @type {PerformanceNavigationTiming | undefined} */ (entry)?.domContentLoadedEventStart);
}

/**
 * Runs the first `initAuto()` once the DOM is ready and the code that loads
 * the library had its chance to call `configure()`:
 * - during parsing: on DOMContentLoaded;
 * - deferred or module script: on DOMContentLoaded, so later deferred scripts
 *   and the statements after the import run first;
 * - loaded after DOMContentLoaded: in the next task, so the statements after
 *   `await import()` and a script's `onload` handler run first.
 */
export function startAuto() {
  const start = () => initAuto();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
    return;
  }

  if (document.readyState === 'interactive' && !domContentLoadedStarted()) {
    let started = false;
    const startOnce = () => {
      if (started) return;
      started = true;
      start();
    };
    // Capture on window runs before the listeners on document, so app code in a
    // DOMContentLoaded listener finds the markup already upgraded.
    window.addEventListener('DOMContentLoaded', startOnce, { capture: true, once: true });
    // Without navigation timing, DOMContentLoaded may already have passed.
    document.addEventListener('readystatechange', startOnce, { once: true });
    return;
  }

  setTimeout(start, 0);
}
