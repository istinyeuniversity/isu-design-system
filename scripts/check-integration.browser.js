// Exercise the real Storybook examples inside a resizable, same-origin frame.
import { createPagination } from '../src/components/Navigation.js';
import { DeclarativeControls, ResponsiveControls, Toolbar } from '../src/components/ControlSizes.stories.js';
import { createDataTable } from '../src/components/Table.js';
import { configure } from '../src/js/config.js';
import { initAuto } from '../src/js/auto-init.js';
import { StateManagement, TeamAssignment } from '../src/components/DualListbox.stories.js';
import { DateRange, SilentUpdates } from '../src/components/FilterToolbar.stories.js';
import { ViewAllLink } from '../src/components/NotificationMenu.stories.js';
import { QuoteItems, SaveFeedback } from '../src/components/EditableTable.stories.js';
import { CustomFolderIcons } from '../src/components/TreeTable.stories.js';
import { Responsive } from '../src/components/Pagination.stories.js';
import { PaginationSizes, RowContextMenu } from '../src/components/DataTable.stories.js';
import { CustomValidation } from '../src/components/FileUpload.stories.js';

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function mount(story) {
  const root = story();
  document.body.replaceChildren(root);
  check(document.documentElement.scrollWidth <= innerWidth, story.name + ' page overflow');
  return root;
}

function input(field, value) {
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

function key(target, key, shiftKey = false) {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }));
}

const controlMetrics = [
  ['xs', 28, 12, 14, 8], ['sm', 36, 14, 16, 12], ['md', 44, 14, 20, 16],
  ['lg', 52, 16, 24, 20], ['xl', 60, 18, 28, 24],
];

function checkPaging() {
  const table = mount(() => createDataTable({
    pageSize: 1, pageSizeOptions: [1, 2], rows: [{ id: 1 }, { id: 2 }],
    columns: [{ key: 'id', label: 'ID' }],
  }));
  const prev = '.isu-data-table-page-btn:first-child';
  const next = '.isu-data-table-page-btn:last-child';
  check(table.querySelector(prev).getBoundingClientRect().height === 28, 'legacy table pager');
  for (const [size, height, font, icon, padding] of controlMetrics) {
    table.classList.add('isu-control-' + size);
    for (const button of [next, prev]) {
      const controls = table.querySelectorAll('.isu-data-table-page-btn, .isu-data-table-page-size select');
      for (const control of controls) {
        const rect = control.getBoundingClientRect();
        check(rect.height === height && rect.width >= height, size + ' DataTable dimensions');
        check(getComputedStyle(control).fontSize === font + 'px', size + ' DataTable font');
      }
      check(table.querySelector(button === next ? prev : next).disabled, 'page boundary');
      table.querySelector(button).focus();
      table.querySelector(button).click();
      check(document.activeElement === table.querySelector(button === next ? prev : next), 'table page focus');
    }
    check(document.documentElement.scrollWidth <= innerWidth, size + ' table overflow');
    table.classList.remove('isu-control-' + size);
    for (const getHref of [undefined, page => '?page=' + page]) {
      const pager = createPagination({ current: 5, total: 12, size, getHref });
      document.body.append(pager);
      const bounds = pager.getBoundingClientRect();
      check(pager.scrollWidth <= pager.clientWidth, size + ' pager overflow');
      for (const control of pager.children) {
        const rect = control.getBoundingClientRect();
        const style = getComputedStyle(control);
        check(rect.height === height && rect.width >= height && rect.left >= bounds.left - 1 &&
          rect.right <= bounds.right + 1, size + ' page dimensions ' + control.className);
        check(style.fontSize === font + 'px' && parseFloat(style.paddingTop) === 0, size + ' page typography');
        const svg = control.querySelector('svg');
        if (svg) {
          const box = svg.getBoundingClientRect();
          check(box.height === icon && box.width === icon &&
            Math.abs(box.top + icon / 2 - rect.top - height / 2) < 1, size + ' arrow alignment');
        } else if (control.matches('.isu-pagination-link')) {
          check(parseFloat(style.paddingLeft) === padding, size + ' page padding');
        }
      }
      if (!getHref) {
        for (const button of pager.querySelectorAll('button')) {
          button.disabled = true;
          check(button.getBoundingClientRect().height === height, size + ' disabled button');
        }
      }
      pager.remove();
    }
  }
  const responsive = mount(Responsive);
  const compact = matchMedia('(min-width: 64rem) and (pointer: fine)').matches;
  check(responsive.querySelector('[aria-current]').getBoundingClientRect().height ===
    (compact ? 28 : 44), 'responsive pagination');
  const example = mount(PaginationSizes);
  const picker = example.querySelector('label select');
  picker.value = 'xl';
  picker.dispatchEvent(new Event('change', { bubbles: true }));
  check(example.querySelector('.isu-data-table-page-btn').getBoundingClientRect().height === 60 &&
    document.documentElement.scrollWidth <= innerWidth, 'live table sizing');
}

function checkSizeComparison(locale) {
  const rows = mount(Toolbar);
  check(rows.children.length === controlMetrics.length, 'size comparison rows');
  for (const [index, [size, height]] of controlMetrics.entries()) {
    const row = rows.children[index];
    check(row.textContent.includes('isu-control-' + size), 'missing size class ' + size);
    check(row.querySelector('select').ariaLabel === (locale === 'en' ? 'Action' : 'İşlem'), 'comparison locale');
    const controls = row.querySelectorAll('.isu-searchbar, .isu-select, .isu-date-picker-input-wrap, .isu-button, .isu-icon-button');
    check(controls.length === 6 && [...controls].every(el => el.offsetHeight === height), size + ' comparison height');
  }
}

function checkCompositeSizes() {
  const host = mount(ResponsiveControls);
  const roots = host.querySelectorAll(':scope > .isu-filter-toolbar, :scope > .isu-editable-table, :scope > .isu-dual-listbox');
  const [toolbar, table, picker] = roots;
  toolbar.querySelector('[aria-expanded]').click();
  const search = toolbar.querySelector('input');
  input(search, 'Ada');
  table.addRow({ name: 'Ece' });
  search.focus();
  const selector = '.isu-input, .isu-select, .isu-button';
  function measure(height, font, icon, padding) {
    // Finish button transitions before measuring the new size.
    for (const animation of host.getAnimations({ subtree: true })) animation.finish();
    const svg = toolbar.querySelector('svg');
    const box = svg.getBoundingClientRect();
    const button = svg.closest('button').getBoundingClientRect();
    check(box.width === icon && box.height === icon &&
      Math.abs(box.top + icon / 2 - button.top - height / 2) < 1, 'toolbar icon alignment');
    check(parseFloat(getComputedStyle(search).paddingLeft) === padding, 'toolbar search padding');
    const errors = [];
    for (const root of roots) {
      for (const field of root.querySelectorAll(selector)) {
        const rect = field.getBoundingClientRect();
        const style = getComputedStyle(field);
        if (rect.height !== height || rect.width < 24 || style.fontSize !== font + 'px') {
          errors.push(root.classList[0] + ' ' + field.classList[0] + ' ' + rect.height);
        }
      }
    }
    check(!errors.length, 'expected ' + height + 'px: ' + errors.join(', '));
    check(document.documentElement.scrollWidth <= innerWidth, 'composite overflow ' + height);
  }
  const compact = matchMedia('(min-width: 64rem) and (pointer: fine)').matches;
  measure(...controlMetrics[compact ? 0 : 2].slice(1));
  for (const root of roots) root.classList.remove('isu-control-md', 'lg:pointer-fine:isu-control-xs');
  check(search.offsetHeight === 44 && table.querySelector('input').offsetHeight === 36 &&
    picker.querySelector('input').offsetHeight === 36, 'original composite sizes');
  for (const [size, ...metrics] of controlMetrics) {
    const modifier = 'isu-control-' + size;
    for (const root of roots) root.classList.add(modifier);
    measure(...metrics);
    for (const root of roots) root.classList.remove(modifier);
  }
  table.classList.add('isu-control-xs');
  check(table.querySelector('input').offsetHeight === 28 && search.offsetHeight === 44 &&
    picker.querySelector('input').offsetHeight === 36, 'independent control sizes');
  check(document.activeElement === search && search.value === 'Ada', 'live sizing keeps focus and value');
}

function checkDeclarativeSizes() {
  const scope = mount(DeclarativeControls);
  initAuto(scope);
  const select = scope.querySelector('label select');
  const hosts = scope.querySelectorAll('[data-isu-filter-toolbar], [data-isu-editable-table], [data-isu-dual-listbox]');
  check(hosts.length === 3, 'declarative sizing examples');
  for (const size of ['xs', 'lg', 'xs']) {
    select.value = size;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    for (const host of hosts) {
      check(host.querySelector('.isu-input').offsetHeight === (size === 'xs' ? 28 : 52), 'live host size ' + size);
    }
  }
  for (const host of hosts) {
    const name = host.firstElementChild.classList[0];
    const original = host.hasAttribute('data-isu-filter-toolbar') ? 44 : 36;
    const field = host.querySelector('.isu-input');
    check(host.childElementCount === 1 && field.offsetHeight === 28, name + ' declarative XS');
    field.focus();
    host.classList.replace('isu-control-xs', 'isu-control-md');
    host.classList.add('lg:pointer-fine:isu-control-xs');
    const compact = matchMedia('(min-width: 64rem) and (pointer: fine)').matches;
    check(field.offsetHeight === (compact ? 28 : 44), name + ' declarative responsive');
    host.className = '';
    check(field.offsetHeight === original && document.activeElement === field, name + ' declarative reset');
  }
}

function exercise(locale) {
  checkDeclarativeSizes();
  checkSizeComparison(locale);
  checkCompositeSizes();
  checkPaging();
  const team = mount(TeamAssignment);
  const [source, target] = team.querySelectorAll('input[type=search]');
  input(source, 'a');
  input(target, 'den');
  const member = team.querySelector('fieldset:last-of-type input[type=checkbox]');
  member.click();
  const unit = team.querySelector('select');
  unit.selectedIndex = 1;
  unit.dispatchEvent(new Event('change'));
  check(member.isConnected && member.checked && source.value === 'a' && target.value === 'den', 'team selection');
  team.querySelector('fieldset:last-of-type button').click();
  check(document.activeElement === target && !source.value && target.value === 'den', 'team reset');

  const state = mount(StateManagement);
  const [left, right] = state.querySelectorAll('input[type=search]');
  const [refresh, swap] = state.querySelectorAll(':scope > button');
  input(left, 'Ada');
  input(right, 'Ece');
  state.querySelectorAll('[type=checkbox]').forEach(box => box.click());
  swap.click();
  check(!state.querySelector('[type=checkbox]'), 'search swap');
  refresh.click();
  swap.click();
  check(state.querySelectorAll(':checked').length === 2 && left.value === 'Ada' && right.value === 'Ece', 'pending checks');
  input(left, '');
  check(state.textContent.includes('Can'), 'new candidates');

  const silent = mount(SilentUpdates);
  const [restore, reset] = silent.querySelectorAll('.isu-filter-toolbar-bar button');
  const queries = silent.querySelector('output');
  restore.click();
  check(silent.querySelector('.isu-chip') && queries.value.endsWith('0'), 'silent restore');
  reset.click();
  check(!silent.querySelector('.isu-chip') && queries.value.endsWith('0'), 'silent clear');
  input(silent.querySelector('input'), 'Ada');
  check(queries.value.endsWith('1'), 'user change after silent update');

  const bar = mount(DateRange);
  const toggle = bar.querySelector('[aria-expanded]');
  toggle.click();
  const end = bar.querySelectorAll('input[type=date]')[1];
  input(end, '2026-12-20');
  toggle.click();
  check(toggle.ariaExpanded === 'true' && document.activeElement === end && bar.getValues().to === '2026-12-20', 'date guard');
  const display = new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
  const date = display.format(new Date('2026-12-20'));
  check(bar.textContent.includes(date) && bar.querySelectorAll('.isu-chip-remove')[1].ariaLabel.includes(date), 'date tag');
  bar.querySelector('.isu-filter-toolbar-tags > button:last-child').click();
  toggle.click();
  check(toggle.ariaExpanded === 'false' && !bar.getValues().from && !bar.getValues().to, 'clear dates');

  const notifications = mount(ViewAllLink);
  notifications.open();
  const link = notifications.querySelector('a[href="#notifications"]');
  check(link?.textContent === (locale === 'tr' ? 'Tümünü gör' : 'View all'), 'notification link');
  const rect = link.getBoundingClientRect();
  check(rect.width && rect.left >= 0 && rect.right <= innerWidth, 'notification clipping');
  for (const [type, options] of [
    ['contextmenu', { button: 2 }], ['auxclick', { button: 1 }],
    ['click', { ctrlKey: true }], ['click', { metaKey: true }],
  ]) {
    // Observe cancellation before suppressing actual navigation in the test frame.
    let native = false;
    const observe = event => {
      native = !event.defaultPrevented;
      event.preventDefault();
    };
    document.addEventListener(type, observe, { once: true });
    link.dispatchEvent(new MouseEvent(type, { ...options, bubbles: true, cancelable: true }));
    document.removeEventListener(type, observe);
    check(native && !link.closest('[role=dialog]').hidden, 'native notification action ' + type);
  }
  notifications.close();

  const quote = mount(QuoteItems);
  const quoteRow = quote.querySelector('tbody tr');
  const widths = () => Array.from(quoteRow.cells, cell => cell.getBoundingClientRect().width).join();
  const originalWidths = widths();
  const height = quoteRow.offsetHeight;
  for (const index of [0, 4, 5, 8]) {
    const cell = quoteRow.cells[index];
    cell.click();
    const field = cell.querySelector('input, select');
    check(widths() === originalWidths && quoteRow.offsetHeight === height, 'editor resized column ' + index);
    check(field.offsetWidth <= cell.offsetWidth, 'editor overflow ' + index);
    key(field, 'Escape');
  }
  quote.destroy();

  const edit = mount(SaveFeedback);
  edit.addRow({ name: 'X'.repeat(81) });
  const invalid = edit.querySelector('tbody tr:last-child input');
  check(invalid.maxLength === 80 && !edit.save() && document.activeElement === invalid, 'editor limit');
  edit.removeRow(1);
  edit.cancel();
  check(edit.querySelector('input').maxLength === 80 && edit.save() &&
    edit.querySelector('[role=status]').textContent.includes('1'), 'editor reset');

  const tree = mount(CustomFolderIcons);
  const line = tree.querySelector('.isu-tree-table-line');
  const button = line.querySelector('button');
  const icon = () => line.querySelector('path').getAttribute('d');
  const closed = icon();
  line.querySelector('svg').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  check(icon() !== closed && button.ariaExpanded === 'true' && document.activeElement === button, 'folder action');
  key(button, 'ArrowRight');
  check(document.activeElement === tree.querySelector('tbody tr:last-child'), 'tree child');
  key(document.activeElement, 'ArrowLeft');
  check(document.activeElement === button, 'tree parent');
  line.lastElementChild.click();
  check(icon() === closed && button.ariaExpanded === 'false' && line.querySelectorAll('button').length === 1, 'label action');

  const table = mount(RowContextMenu);
  const trigger = table.querySelector('tbody button');
  for (const keyboard of [false, true]) {
    if (keyboard) key(trigger, 'F10', true);
    else table.querySelector('tbody td').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    check(table.querySelector('.isu-menu.is-open')?.textContent.includes('Ada'), 'row menu');
    key(document.activeElement, 'Escape');
    check(document.activeElement === trigger && !table.querySelector('.isu-menu.is-open'), 'menu focus');
  }

  const upload = mount(CustomValidation);
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(new File([], 'empty.pdf'));
  dataTransfer.items.add(new File([new Uint8Array(5 * 1024 ** 2 + 1)], 'big.pdf'));
  for (const name of ['a.pdf', 'a.pdf', 'bad.jpg', 'b.pdf', 'c.pdf', 'd.pdf', 'e.pdf', 'f.pdf']) {
    dataTransfer.items.add(new File(['x'], name));
  }
  upload.querySelector('[role=button]').dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true }));
  check(upload.getFiles().map(file => file.name).join() === 'a.pdf,b.pdf,c.pdf,d.pdf,e.pdf', 'accepted files');
  upload.removeFile(upload.getFiles()[0]);
  check(upload.querySelector(':scope > [role=alert]').childElementCount === 5 &&
    upload.querySelector('input[type=file]').files.length === 4, 'batch errors and native file list');
}

window.runIntegrationChecks = () => {
  // Resolve the story's fragment link as it would on an HTTP page, without a server.
  const base = document.createElement('base');
  base.href = 'https://example.invalid/';
  document.head.append(base);
  let count = 0;
  for (const width of [320, 375, 768, 1024, 1440]) {
    frameElement.width = width;
    for (const theme of ['light', 'dark']) {
      document.documentElement.dataset.theme = theme;
      for (const locale of ['tr', 'en']) {
        configure({ locale });
        document.documentElement.lang = locale;
        try {
          check(innerWidth === width, 'frame width');
          exercise(locale);
          count++;
        } catch (error) {
          return [width, theme, locale, error.message].join(' ');
        }
      }
    }
  }
  return 'PASS ' + count + ' integration scenarios';
};
