import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBreadcrumb, createNavBar, createPagination, createTabs } from './Navigation.js';
import { configure, resetConfig } from '../js/config.js';

afterEach(() => {
  resetConfig();
  document.body.replaceChildren();
});

function pageButtons(nav) {
  return [...nav.querySelectorAll('.isu-pagination-link')];
}

describe('createPagination', () => {
  it.each(['xs', 'sm', 'md', 'lg', 'xl'])('keeps %s sizing on the nav through page changes', size => {
    const nav = createPagination({ size, current: 2, total: 12 });
    document.body.append(nav);
    nav.querySelector('.isu-pagination-next').click();
    expect(nav.classList.contains('isu-control-' + size)).toBe(true);
    expect(document.activeElement).toBe(nav.querySelector('[aria-current=page]'));
    nav.setTotal(1);
    expect(nav.classList.contains('isu-control-' + size)).toBe(true);
    expect(nav.querySelector('.isu-pagination-next')).toBeNull();
  });

  it('keeps the default class list and ignores unsupported sizes', () => {
    expect(createPagination().className).toBe('isu-pagination');
    expect(createPagination({ size: 'bad class' }).className).toBe('isu-pagination');
  });

  it('calls onPageChange and moves the current page on click', () => {
    const onPageChange = vi.fn();
    const nav = createPagination({ current: 1, total: 10, onPageChange });
    document.body.appendChild(nav);

    pageButtons(nav).find((b) => b.textContent === '3').click();

    expect(onPageChange).toHaveBeenCalledTimes(1);
    expect(onPageChange.mock.calls[0][0]).toBe(3);
    expect(nav.getPage()).toBe(3);
    const current = nav.querySelector('[aria-current="page"]');
    expect(current.textContent).toBe('3');
    expect(current.classList.contains('active')).toBe(true);
  });

  it('prev/next buttons step one page and are hidden at the edges', () => {
    const nav = createPagination({ current: 1, total: 3 });
    expect(nav.querySelector('.isu-pagination-prev')).toBeNull();
    nav.querySelector('.isu-pagination-next').click();
    expect(nav.getPage()).toBe(2);
    nav.querySelector('.isu-pagination-next').click();
    expect(nav.getPage()).toBe(3);
    expect(nav.querySelector('.isu-pagination-next')).toBeNull();
    nav.querySelector('.isu-pagination-prev').click();
    expect(nav.getPage()).toBe(2);
  });

  it('never logs to the console', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const nav = createPagination({ current: 5, total: 10 });
    nav.querySelectorAll('button').forEach((b) => b.click());
    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it('renders links with getHref and lets the browser navigate', () => {
    const onPageChange = vi.fn();
    const nav = createPagination({ current: 2, total: 5, getHref: (p) => `?page=${p}`, onPageChange });
    const link = pageButtons(nav).find((a) => a.textContent === '4');
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('?page=4');
    expect(nav.getPage()).toBe(2);
  });

  it('setPage / setTotal clamp and re-render without calling onPageChange', () => {
    const onPageChange = vi.fn();
    const nav = createPagination({ current: 2, total: 5, onPageChange });
    nav.setPage(99);
    expect(nav.getPage()).toBe(5);
    nav.setTotal(3);
    expect(nav.getPage()).toBe(3);
    expect(pageButtons(nav).map((b) => b.textContent)).toEqual(['1', '2', '3']);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('keeps the historical labels without a locale and translates with one', () => {
    let nav = createPagination({ current: 2, total: 5 });
    expect(nav.getAttribute('aria-label')).toBe('Pagination');
    expect(nav.querySelector('.isu-pagination-prev .isu-sr-only').textContent).toBe('Previous');

    configure({ locale: 'tr' });
    nav = createPagination({ current: 2, total: 5 });
    expect(nav.getAttribute('aria-label')).toBe('Sayfalama');
    expect(nav.querySelector('.isu-pagination-prev .isu-sr-only').textContent).toBe('Önceki sayfa');
  });

  it('works without arguments', () => {
    expect(() => createPagination()).not.toThrow();
  });
});

describe('createBreadcrumb', () => {
  it('marks the last plain item as the current page', () => {
    const nav = createBreadcrumb({ items: [{ label: 'Home', href: '/' }, { label: 'Page' }] });
    const current = nav.querySelector('.isu-breadcrumb-current');
    expect(current.textContent).toBe('Page');
    expect(current.getAttribute('aria-current')).toBe('page');
  });
});

describe('createNavBar', () => {
  it('inserts the brand as text, not HTML', () => {
    const nav = createNavBar({ brand: '<img src=x onerror=alert(1)>' });
    const brand = nav.querySelector('.isu-nav-brand span');
    expect(brand.textContent).toBe('<img src=x onerror=alert(1)>');
    expect(nav.querySelectorAll('.isu-nav-brand img')).toHaveLength(1);
  });

  it('loads the logo from the configured assets path', () => {
    configure({ assetsPath: '/static/isu/logos/' });
    const nav = createNavBar();
    expect(nav.querySelector('.isu-nav-brand img').getAttribute('src')).toBe('/static/isu/logos/en/logo-blue.svg');
  });
});

describe('legacy createTabs (Navigation.js)', () => {
  it('switches tabs and warns once that it is deprecated', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onChange = vi.fn();
    const el = createTabs({ tabs: [{ label: 'A', content: 'a' }, { label: 'B', content: 'b' }], onChange });
    createTabs({ tabs: [] });
    el.querySelectorAll('button')[1].click();
    expect(onChange).toHaveBeenCalledWith(1);
    expect(el.querySelector('h4').textContent).toBe('B');
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
