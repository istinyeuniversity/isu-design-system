function hasAccessibleName(el) {
  if (el.hasAttribute('aria-label') && el.getAttribute('aria-label').trim()) return true;
  if (el.hasAttribute('aria-labelledby')) return true;
  if (el.hasAttribute('title')) return true;
  const text = (el.textContent || '').trim();
  if (text) return true;
  const labelled = el.querySelector('[aria-label], img[alt]');
  if (labelled) return true;
  return false;
}

function isFocusable(el) {
  const tag = el.tagName.toLowerCase();
  if (['a', 'button', 'input', 'select', 'textarea'].includes(tag)) return true;
  if (el.hasAttribute('tabindex')) return true;
  return false;
}

/**
 * Adds a CSS tooltip to an existing element. Makes it focusable and gives it an
 * accessible name from `text` when it has none.
 * @template {Element} T
 * @param {T} el
 * @param {string} text
 * @param {'top' | 'bottom' | 'left' | 'right'} [placement='top']
 * @returns {T}
 */
export function attachTooltip(el, text, placement = 'top') {
  if (!(el instanceof Element)) return el;
  el.setAttribute('data-tooltip', text);
  el.setAttribute('data-tooltip-placement', placement);

  if (!isFocusable(el)) {
    el.setAttribute('tabindex', '0');
  }

  if (!hasAccessibleName(el)) {
    el.setAttribute('aria-label', text);
    el.dataset.isuTooltipLabelled = '1';
  }

  if (!el.__isuTooltipWired) {
    const clear = () => el.removeAttribute('data-tooltip-dismissed');
    el.addEventListener('blur', clear);
    el.addEventListener('mouseleave', clear);
    el.addEventListener('focus', clear);
    el.addEventListener('mouseenter', clear);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.hasAttribute('data-tooltip') && !el.hasAttribute('data-tooltip-dismissed')) {
        el.setAttribute('data-tooltip-dismissed', '');
        e.stopPropagation();
      }
    });
    el.__isuTooltipWired = true;
  }

  return el;
}

/**
 * Removes a tooltip added by `attachTooltip` (and the label it added).
 * @template {Element} T
 * @param {T} el
 * @returns {T}
 */
export function removeTooltip(el) {
  if (!(el instanceof Element)) return el;
  el.removeAttribute('data-tooltip');
  el.removeAttribute('data-tooltip-placement');
  el.removeAttribute('data-tooltip-dismissed');
  if (el.dataset.isuTooltipLabelled === '1') {
    el.removeAttribute('aria-label');
    delete el.dataset.isuTooltipLabelled;
  }
  return el;
}

/**
 * @typedef {object} TooltipWrapperOptions
 * @property {string} [text]
 * @property {'top' | 'bottom' | 'left' | 'right'} [placement='top']
 * @property {Element} [child] Element the tooltip describes.
 */

/**
 * Wraps an element in a span that carries the tooltip.
 * @param {TooltipWrapperOptions} [options]
 * @returns {HTMLSpanElement}
 */
export function createTooltipWrapper({ text, placement = 'top', child } = {}) {
  const wrapper = document.createElement('span');
  wrapper.style.display = 'inline-block';
  if (child instanceof Element) wrapper.appendChild(child);
  attachTooltip(wrapper, text, placement);
  return wrapper;
}
