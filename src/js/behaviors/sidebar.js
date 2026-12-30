// Sidebar behavior on existing markup: collapsible groups
// (`.isu-sidebar-group` > `.isu-sidebar-group-trigger` + `.isu-sidebar-group-items`)
// and navigation callbacks. Shared by createSidebar() and `data-isu-sidebar`.

let sidebarGroupUid = 0;

function setGroupOpenState(group, open) {
  const trigger = group.querySelector('.isu-sidebar-group-trigger');
  const body = group.querySelector('.isu-sidebar-group-items');
  if (!trigger || !body) return;

  if (!body.id) body.id = `isu-sidebar-group-${++sidebarGroupUid}`;
  trigger.setAttribute('aria-controls', body.id);
  group.classList.toggle('is-open', open);
  trigger.setAttribute('aria-expanded', String(open));
  if (open) body.removeAttribute('hidden');
  else body.setAttribute('hidden', '');
}

/**
 * @param {Element} sidebarRoot
 * @param {(link: { href: string, label: string }, event: MouseEvent) => void} [onNavigate]
 */
export function enhanceSidebarInteractions(sidebarRoot, onNavigate) {
  const groups = sidebarRoot.querySelectorAll('.isu-sidebar-group');
  groups.forEach((group) => {
    const trigger = group.querySelector('.isu-sidebar-group-trigger');
    if (!trigger) return;

    const initialOpen = group.getAttribute('data-open') === 'true';
    setGroupOpenState(group, initialOpen);

    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      setGroupOpenState(group, !isOpen);
    });

    trigger.addEventListener('keydown', (e) => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setGroupOpenState(group, !isOpen);
      } else if (e.key === 'ArrowRight' && !isOpen) {
        e.preventDefault();
        setGroupOpenState(group, true);
      } else if (e.key === 'ArrowLeft' && isOpen) {
        e.preventDefault();
        setGroupOpenState(group, false);
      }
    });
  });

  const links = sidebarRoot.querySelectorAll('.isu-sidebar-link[href], .isu-sidebar-child-link[href]');
  links.forEach((link) => {
    if (link.classList.contains('is-disabled') || link.getAttribute('aria-disabled') === 'true') {
      link.setAttribute('aria-disabled', 'true');
      link.tabIndex = -1;
    }
    link.addEventListener('click', (e) => {
      if (link.classList.contains('is-disabled') || link.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        return;
      }
      if (typeof onNavigate === 'function') {
        onNavigate(
          {
            href: link.getAttribute('href') || '#',
            label: link.getAttribute('data-label') || link.textContent.trim(),
          },
          e
        );
      }
    });
  });
}
