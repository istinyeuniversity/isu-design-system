// Use fixed placement for clipping ancestors and viewport collisions.
const GAP = 6; // matches the 0.375rem offset of the isu-menu-* placements
const MARGIN = 8; // keep this far from the viewport edges
const CLIPPING = new Set(['auto', 'scroll', 'hidden', 'clip']);

function clippingAncestor(element) {
  for (let node = element.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
    const { overflow, overflowX, overflowY } = getComputedStyle(node);
    // The shorthand may hold two values ("hidden auto"); some engines leave the longhands empty.
    if (`${overflow} ${overflowX} ${overflowY}`.split(/\s+/).some((value) => CLIPPING.has(value))) return node;
  }
  return null;
}

// A transformed or filtered ancestor, not the viewport, becomes the containing
// block of a fixed element. A probe at 0,0 shows where that block starts.
function containingBlockOrigin(panel) {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none';
  panel.parentElement.append(probe);
  const { top, left } = probe.getBoundingClientRect();
  probe.remove();
  return { top, left };
}

function isVisibleWithin(rect, container) {
  const box = container.getBoundingClientRect();
  return rect.bottom > box.top && rect.top < box.bottom && rect.right > box.left && rect.left < box.right;
}

const STYLE_KEYS = ['position', 'inset', 'top', 'left', 'marginLeft', 'maxHeight', 'overflowY'];

/**
 * @param {HTMLElement} root The element the panel is anchored to.
 * @param {HTMLElement} panel The open panel (`.isu-menu`).
 * @param {() => void} onDetach Called when the root scrolls out of its container.
 * @returns {{ start: () => void, stop: () => void }}
 */
export function anchorPanel(root, panel, onDetach) {
  let container = null;
  let original;
  let observer;
  function reset() {
    Object.assign(panel.style, original);
  }

  function position() {
    const anchor = root.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = window.innerHeight;
    const offscreen = (anchor.width || anchor.height) &&
      (anchor.bottom <= 0 || anchor.top >= viewportHeight || anchor.right <= 0 || anchor.left >= viewportWidth);
    if (offscreen || (container && (!root.isConnected || !isVisibleWithin(anchor, container)))) {
      onDetach();
      return;
    }

    reset();
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const classes = panel.classList;
    const centered = classes.contains('-translate-x-1/2');
    const alignEnd = classes.contains('isu-menu-bottom-end') || classes.contains('isu-menu-top-end');
    let above = classes.contains('isu-menu-top-start') || classes.contains('isu-menu-top-end');

    const belowSpace = viewportHeight - anchor.bottom - GAP - MARGIN;
    const aboveSpace = anchor.top - GAP - MARGIN;
    const fitsBelow = height <= belowSpace;
    const fitsAbove = height <= aboveSpace;
    const requestedLeft = centered ? (anchor.left + anchor.right - width) / 2 : alignEnd ? anchor.right - width : anchor.left;
    if (!container && (above ? fitsAbove : fitsBelow) &&
        requestedLeft >= MARGIN && requestedLeft + width <= viewportWidth - MARGIN) return;
    if (!fitsAbove && !fitsBelow) above = aboveSpace > belowSpace;
    else if (above && !fitsAbove && fitsBelow) above = false;
    else if (!above && !fitsBelow && fitsAbove) above = true;

    const left = Math.min(Math.max(requestedLeft, MARGIN), Math.max(MARGIN, viewportWidth - MARGIN - width));
    const available = Math.max(0, above ? aboveSpace : belowSpace);
    if (height > available) {
      panel.style.maxHeight = available + 'px';
      panel.style.overflowY = 'auto';
    }
    const top = above ? anchor.top - GAP - Math.min(height, available) : anchor.bottom + GAP;

    Object.assign(panel.style, { position: 'fixed', inset: 'auto', marginLeft: '0', top: '0px', left: '0px' });
    const origin = containingBlockOrigin(panel);
    // A centered popover keeps its -50% translate; place its center, not its edge.
    const x = left - origin.left + (centered ? width / 2 : 0);
    panel.style.top = `${top - origin.top}px`;
    panel.style.left = `${x}px`;
  }

  function onViewportChange(event) {
    if (event?.target instanceof Node && panel.contains(event.target)) return;
    position();
  }

  return {
    start() {
      container = clippingAncestor(root);
      original = Object.fromEntries(STYLE_KEYS.map(key => [key, panel.style[key]]));
      // Search results, expanded branches and asynchronous notifications can
      // change the open panel's height without a viewport event.
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => {
          if (original) position();
        });
        observer.observe(panel);
      }
      window.addEventListener('resize', onViewportChange);
      window.addEventListener('scroll', onViewportChange, true);
      position();
    },
    stop() {
      if (!original) return;
      container = null;
      observer?.disconnect();
      observer = null;
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
      reset();
      original = null;
    },
  };
}
