// Storybook mounts the sidebar asynchronously. Reuse its component glyph
// once at the SVG sprite level so collapsed and future groups match too.
const observer = new MutationObserver(useComponentIcon);
observer.observe(document.documentElement, { childList: true, subtree: true });
useComponentIcon();

function useComponentIcon() {
  const group = document.querySelector('#icon--group path');
  const glyph = document.querySelector('#icon--component path');
  const icon = document.querySelector('.sidebar-item svg[type="component"]');
  if (!group || !glyph || !icon) return;

  observer.disconnect();
  group.setAttribute('d', glyph.getAttribute('d'));
  group.setAttribute('fill', getComputedStyle(icon).color);
}
