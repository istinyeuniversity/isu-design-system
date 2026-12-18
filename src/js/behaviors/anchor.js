// Menus and popovers sit absolutely positioned inside their root. Inside a
// container that scrolls or clips (a table's scroll area, a modal body, a card
// with overflow hidden) that box would cut the open panel off. While open, such
// a panel is placed with `position: fixed` against its root instead, so it can
// leave the container. Outside clipping containers nothing changes.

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

const STYLE_KEYS = ['position', 'inset', 'top', 'left', 'marginLeft'];

/**
 * @param {HTMLElement} root The element the panel is anchored to.
 * @param {HTMLElement} panel The open panel (`.isu-menu`).
 * @param {() => void} onDetach Called when the root scrolls out of its container.
 * @returns {{ start: () => void, stop: () => void }}
 */
export function anchorPanel(root, panel, onDetach) {
  let container = null;

  function position() {
    const anchor = root.getBoundingClientRect();
    if (!root.isConnected || !isVisibleWithin(anchor, container)) {
      onDetach();
      return;
    }

    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = window.innerHeight;
    const classes = panel.classList;
    const centered = classes.contains('-translate-x-1/2');
    const alignEnd = classes.contains('isu-menu-bottom-end') || classes.contains('isu-menu-top-end');
    let above = classes.contains('isu-menu-top-start') || classes.contains('isu-menu-top-end');

    const fitsBelow = anchor.bottom + GAP + height <= viewportHeight - MARGIN;
    const fitsAbove = anchor.top - GAP - height >= MARGIN;
    if (above && !fitsAbove && fitsBelow) above = false;
    else if (!above && !fitsBelow && fitsAbove) above = true;

    let left = centered ? (anchor.left + anchor.right) / 2 - width / 2 : alignEnd ? anchor.right - width : anchor.left;
    left = Math.min(Math.max(left, MARGIN), Math.max(MARGIN, viewportWidth - MARGIN - width));
    const top = above ? anchor.top - GAP - height : anchor.bottom + GAP;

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
      if (!container) return;
      position();
      window.addEventListener('resize', onViewportChange);
      window.addEventListener('scroll', onViewportChange, true);
    },
    stop() {
      if (!container) return;
      container = null;
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
      STYLE_KEYS.forEach((key) => { panel.style[key] = ''; });
    },
  };
}
