import { controlSizes } from '../js/control-size.js';
import { getConfig, t, warnDeprecated } from '../js/config.js';

const CHEVRON_LEFT = '<svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>';
const CHEVRON_RIGHT = '<svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>';
const HAMBURGER = '<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>';

/**
 * @typedef {object} BreadcrumbItem
 * @property {string} label
 * @property {string} [href] Omit for the current page (last item).
 */

/**
 * @typedef {object} BreadcrumbOptions
 * @property {BreadcrumbItem[]} [items=[]]
 * @property {string} [ariaLabel] Accessible name of the `<nav>` landmark.
 */

/**
 * Breadcrumb trail. The last item without `href` is marked as the current page.
 * @param {BreadcrumbOptions} [options]
 * @returns {HTMLElement}
 */
export function createBreadcrumb({ items = [], ariaLabel } = {}) {
  const breadcrumb = document.createElement('nav');
  breadcrumb.className = 'isu-breadcrumb';
  if (ariaLabel) breadcrumb.setAttribute('aria-label', ariaLabel);

  items.forEach((item, index) => {
    if (index > 0) {
      const separator = document.createElement('span');
      separator.className = 'isu-breadcrumb-separator';
      separator.setAttribute('aria-hidden', 'true');
      separator.textContent = '/';
      breadcrumb.appendChild(separator);
    }

    if (item.href) {
      const link = document.createElement('a');
      link.className = 'isu-breadcrumb-link';
      link.href = item.href;
      link.textContent = item.label;
      breadcrumb.appendChild(link);
    } else {
      const span = document.createElement('span');
      span.className = 'isu-breadcrumb-current';
      if (index === items.length - 1) span.setAttribute('aria-current', 'page');
      span.textContent = item.label;
      breadcrumb.appendChild(span);
    }
  });

  return breadcrumb;
}

/**
 * @typedef {object} PaginationOptions
 * @property {import('../js/control-size.js').ControlSize} [size='sm']
 * @property {number} [current=1] Current page (1-based).
 * @property {number} [total=10] Number of pages.
 * @property {boolean} [showPrevNext=true]
 * @property {number} [maxVisible=5] Page numbers shown around the current page (first/last are always shown).
 * @property {(page: number) => string} [getHref] Render real links (server-side paging); without it pages are buttons.
 * @property {(page: number, event: Event) => void} [onPageChange] Called when the user picks a page. With `getHref`, call `event.preventDefault()` to handle navigation yourself.
 * @property {string} [ariaLabel] Accessible name of the `<nav>` landmark.
 */

/**
 * @typedef {object} PaginationInstance
 * @property {() => number} getPage
 * @property {(page: number) => void} setPage Changes the page without calling `onPageChange`.
 * @property {(total: number) => void} setTotal
 */

/**
 * Page navigation. Keeps its own current page: clicking a page re-renders the
 * control and calls `onPageChange`.
 * @param {PaginationOptions} [options]
 * @returns {HTMLElement & PaginationInstance}
 */
export function createPagination({
  size,
  current = 1,
  total = 10,
  showPrevNext = true,
  maxVisible = 5,
  getHref,
  onPageChange,
  ariaLabel = t('pagination.label', 'Pagination'),
} = {}) {
  const pagination = /** @type {HTMLElement & PaginationInstance} */ (document.createElement('nav'));
  pagination.className = 'isu-pagination';
  if (controlSizes.includes(size)) pagination.classList.add('isu-control-' + size);
  pagination.setAttribute('aria-label', ariaLabel);

  let page = clampPage(current, total);
  let pageCount = Math.max(1, total);

  function clampPage(p, max) {
    const n = Math.round(Number(p)) || 1;
    return Math.min(Math.max(1, n), Math.max(1, max));
  }

  function select(target, event) {
    const next = clampPage(target, pageCount);
    if (typeof onPageChange === 'function') onPageChange(next, event);
    if (getHref && event.defaultPrevented === false) return; // browser navigates
    if (next === page) return;
    page = next;
    render();
    const active = pagination.querySelector('[aria-current="page"]');
    if (active) active.focus();
  }

  function control(target, { className, html, text, label, isCurrent = false }) {
    const el = document.createElement(getHref ? 'a' : 'button');
    if (getHref) {
      el.href = getHref(target);
    } else {
      el.type = 'button';
    }
    el.className = className;
    if (html) el.innerHTML = html;
    if (text != null) el.textContent = text;
    if (label) el.setAttribute('aria-label', label);
    if (isCurrent) el.setAttribute('aria-current', 'page');
    el.addEventListener('click', (event) => {
      if (!getHref) event.preventDefault();
      select(target, event);
    });
    return el;
  }

  function pageLink(target) {
    const isCurrent = target === page;
    return control(target, {
      className: isCurrent ? 'isu-pagination-link active' : 'isu-pagination-link',
      text: String(target),
      label: t('pagination.page', undefined, target),
      isCurrent,
    });
  }

  function ellipsis() {
    const el = document.createElement('span');
    el.className = 'isu-pagination-item isu-pagination-ellipsis';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = '...';
    return el;
  }

  function render() {
    pagination.replaceChildren();

    if (showPrevNext && page > 1) {
      const prevLabel = t('pagination.prev', 'Previous');
      pagination.appendChild(control(page - 1, {
        className: 'isu-pagination-prev',
        html: `${CHEVRON_LEFT}<span class="isu-sr-only"></span>`,
      }));
      pagination.lastChild.querySelector('.isu-sr-only').textContent = prevLabel;
    }

    let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
    const endPage = Math.min(pageCount, startPage + maxVisible - 1);
    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
      pagination.appendChild(pageLink(1));
      if (startPage > 2) pagination.appendChild(ellipsis());
    }
    for (let i = startPage; i <= endPage; i++) {
      pagination.appendChild(pageLink(i));
    }
    if (endPage < pageCount) {
      if (endPage < pageCount - 1) pagination.appendChild(ellipsis());
      pagination.appendChild(pageLink(pageCount));
    }

    if (showPrevNext && page < pageCount) {
      const nextLabel = t('pagination.next', 'Next');
      pagination.appendChild(control(page + 1, {
        className: 'isu-pagination-next',
        html: `<span class="isu-sr-only"></span>${CHEVRON_RIGHT}`,
      }));
      pagination.lastChild.querySelector('.isu-sr-only').textContent = nextLabel;
    }
  }

  render();

  pagination.getPage = () => page;
  pagination.setPage = (p) => {
    page = clampPage(p, pageCount);
    render();
  };
  pagination.setTotal = (n) => {
    pageCount = Math.max(1, Math.round(Number(n)) || 1);
    page = clampPage(page, pageCount);
    render();
  };

  return pagination;
}

/**
 * @typedef {object} LegacyTab
 * @property {string} label
 * @property {string} [content] Panel content. String values are inserted as HTML: pass only trusted markup.
 */

/**
 * @typedef {object} LegacyTabsOptions
 * @property {LegacyTab[]} [tabs=[]]
 * @property {number} [activeTab=0]
 * @property {(index: number) => void} [onChange]
 */

/**
 * Legacy tab strip. Not exported from the package entry: `createTabs` there is
 * the accessible component from `Tabs.js`.
 * @deprecated Use `createTabs` from `isu-design-system` (Tabs.js) instead.
 * @param {LegacyTabsOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createTabs({ tabs = [], activeTab = 0, onChange } = {}) {
  warnDeprecated(
    'Navigation.createTabs',
    'createTabs from src/components/Navigation.js; use createTabs from the package entry (Tabs.js).',
  );
  const container = document.createElement('div');

  const tabNav = document.createElement('div');
  tabNav.className = 'isu-nav-tabs';
  const nav = document.createElement('nav');
  nav.className = 'isu-flex';
  tabNav.appendChild(nav);
  container.appendChild(tabNav);

  const tabContent = document.createElement('div');
  tabContent.className = 'isu-card';
  container.appendChild(tabContent);

  let active = activeTab;
  const buttons = tabs.map((tab, index) => {
    const tabButton = document.createElement('button');
    tabButton.type = 'button';
    tabButton.textContent = tab.label;
    tabButton.addEventListener('click', () => {
      if (index === active) return;
      active = index;
      render();
      if (typeof onChange === 'function') onChange(index);
    });
    nav.appendChild(tabButton);
    return tabButton;
  });

  function render() {
    buttons.forEach((btn, index) => {
      btn.className = index === active ? 'isu-nav-link isu-nav-tab active' : 'isu-nav-link isu-nav-tab';
      btn.setAttribute('aria-pressed', String(index === active));
    });
    tabContent.replaceChildren();
    const heading = document.createElement('h4');
    heading.className = 'isu-heading-4';
    heading.textContent = tabs[active]?.label || 'Tab Content';
    const body = document.createElement('p');
    body.className = 'isu-body';
    body.innerHTML = tabs[active]?.content || 'Tab content goes here...';
    tabContent.append(heading, body);
  }

  render();
  return container;
}

/**
 * @typedef {object} NavBarLink
 * @property {string} label
 * @property {string} [href='#']
 * @property {boolean} [active]
 */

/**
 * @typedef {object} NavBarOptions
 * @property {string} [brand='ISU Design System'] Brand text next to the logo (inserted as text).
 * @property {string} [brandHref='/']
 * @property {NavBarLink[]} [links=[]]
 */

/**
 * Top navigation bar with a responsive mobile menu.
 * @param {NavBarOptions} [options]
 * @returns {HTMLElement}
 */
export function createNavBar({ brand = 'ISU Design System', brandHref = '/', links = [] } = {}) {
  const nav = document.createElement('nav');
  nav.className = 'isu-nav';

  const container = document.createElement('div');
  container.className = 'isu-nav-container';

  const brandLink = document.createElement('a');
  brandLink.className = 'isu-nav-brand';
  brandLink.href = brandHref;
  const logo = document.createElement('img');
  logo.src = `${getConfig().assetsPath}/en/logo-blue.svg`;
  logo.alt = 'ISU Logo';
  logo.className = 'isu-nav-brand-logo';
  const brandText = document.createElement('span');
  brandText.textContent = brand;
  brandLink.append(logo, brandText);
  container.appendChild(brandLink);

  const menu = document.createElement('div');
  menu.className = 'isu-nav-menu';
  links.forEach((link) => {
    const linkEl = document.createElement('a');
    linkEl.className = link.active ? 'isu-nav-link active' : 'isu-nav-link';
    linkEl.href = link.href || '#';
    if (link.active) linkEl.setAttribute('aria-current', 'page');
    linkEl.textContent = link.label;
    menu.appendChild(linkEl);
  });
  container.appendChild(menu);

  const mobileBtn = document.createElement('button');
  const mobileMenuId = `isu-nav-mobile-${Math.random().toString(36).slice(2, 8)}`;
  mobileBtn.className = 'isu-nav-mobile-btn';
  mobileBtn.type = 'button';
  mobileBtn.setAttribute('aria-label', t('navBar.toggle', 'Toggle navigation menu'));
  mobileBtn.setAttribute('aria-expanded', 'false');
  mobileBtn.setAttribute('aria-controls', mobileMenuId);
  mobileBtn.innerHTML = HAMBURGER;
  container.appendChild(mobileBtn);

  nav.appendChild(container);

  const mobileMenu = document.createElement('div');
  mobileMenu.className = 'isu-nav-mobile';
  mobileMenu.id = mobileMenuId;
  const mobileMenuInner = document.createElement('div');
  mobileMenuInner.className = 'isu-nav-mobile-menu';
  links.forEach((link) => {
    const linkEl = document.createElement('a');
    linkEl.className = link.active ? 'isu-nav-mobile-link active' : 'isu-nav-mobile-link';
    linkEl.href = link.href || '#';
    if (link.active) linkEl.setAttribute('aria-current', 'page');
    linkEl.textContent = link.label;
    mobileMenuInner.appendChild(linkEl);
  });
  mobileMenu.appendChild(mobileMenuInner);
  nav.appendChild(mobileMenu);

  mobileBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    mobileBtn.setAttribute('aria-expanded', String(isOpen));
  });

  return nav;
}
