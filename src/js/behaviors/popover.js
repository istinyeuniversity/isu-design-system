import { t } from '../config.js';
import { getFocusable } from './focus.js';
import { placements, wirePopup } from './popup.js';

// Prefer flipping to shrinking. Keep the panel anchored to the trigger even
// when neither side has room for a full-width panel on a narrow viewport.
const widths = new Map([[18, 'w-72'], [16, 'w-64'], [14, 'w-56'], [12, 'w-48'], [10, 'w-40']]);
const sizes = [...widths.keys()];

function place(root, panel, placement) {
  const rect = root.getBoundingClientRect();
  const [side, align] = placement.split('-');
  const viewport = document.documentElement.clientWidth || window.innerWidth;
  const center = (rect.left + rect.right) / 2;
  const space = { start: viewport - rect.left, end: rect.right, center: 2 * Math.min(center, viewport - center) };
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const reverse = align === 'start' ? 'end' : 'start';
  const edges = [align, reverse, 'center'];
  const edge = edges.find(key => space[key] >= sizes[0] * rem)
    || edges.reduce((best, key) => space[key] > space[best] ? key : best);
  const size = sizes.find(value => value * rem <= space[edge]) || sizes.at(-1);
  panel.classList.remove(...Object.values(placements), ...widths.values());
  panel.classList.add(widths.get(size));
  panel.classList.toggle('ml-[50%]', edge === 'center');
  panel.classList.toggle('-translate-x-1/2', edge === 'center');
  const above = rect.top;
  const below = window.innerHeight - rect.bottom;
  const height = panel.offsetHeight + 8;
  const top = side === 'top' ? above >= height || above >= below : below < height && above > below;
  panel.classList.add(placements[`${top ? 'top' : 'bottom'}-${edge === 'center' ? 'start' : edge}`]);
}

export function wirePopover(root, { trigger, panel, placement, onOpenChange }) {
  if (!Object.prototype.hasOwnProperty.call(placements, placement)) placement = 'bottom-start';
  root.classList.add('isu-menu-root');
  panel.classList.add('isu-menu', 'max-h-[40dvh]', 'overflow-auto', '[overflow-wrap:anywhere]');
  panel.tabIndex = -1;
  panel.hidden = true;
  if (!panel.hasAttribute('aria-label') && !panel.hasAttribute('aria-labelledby')) {
    panel.setAttribute('aria-label', trigger.getAttribute('aria-label') || trigger.textContent.trim() || t('popover.label', 'Details'));
  }

  function reposition(event) {
    if (event && !root.isConnected) return api.close({ returnFocus: false });
    if (!event || event.target === window || !panel.contains(event.target)) place(root, panel, placement);
  }
  const api = wirePopup(root, {
    trigger, panel, role: 'dialog', onOpenChange,
    onOpen() {
      panel.hidden = false;
      reposition();
      window.addEventListener('resize', reposition);
      window.addEventListener('scroll', reposition, true);
      (getFocusable(panel)[0] || panel).focus({ preventScroll: true });
    },
    onClose() {
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
      panel.hidden = true;
    },
  });
  return Object.assign(root, api);
}
