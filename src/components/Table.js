import { renderCell } from '../js/behaviors/table.js';
import { createSkeleton } from './Skeleton.js';
import { createSearchbar } from './Searchbar.js';
import { createEmptyState } from './EmptyState.js';
import { message, t } from '../js/config.js';

/**
 * @typedef {object} TableOptions
 * @property {'comfortable' | 'compact'} [density]
 * @property {boolean} [striped]
 * @property {boolean} [bordered]
 * @property {boolean} [stickyHeader]
 * @property {Array<'left'|'center'|'right'>} [align]
 * @property {number[]} [selectedRows] Zero-based row indexes.
 * @property {boolean} [loading]
 * @property {string} [emptyText]
 * @property {string[]} [headers=[]]
 * @property {Array<Array<string | number> | Record<string, string | number>>} [rows=[]] Arrays (by position) or objects keyed by header text. Cells are inserted as text.
 * @property {string} [caption='']
 * @property {string} [ariaLabel='']
 */

/**
 * Simple static table. For sorting, search, paging or selection use `createDataTable`.
 * @param {TableOptions} [options]
 * @returns {HTMLTableElement}
 */
export function createTable({
  headers = [], rows = [], caption = '', ariaLabel = '', density = 'comfortable',
  striped = false, bordered = false, stickyHeader = false, align = [], selectedRows = [],
  loading = false, emptyText = '',
} = {}) {
  const table = document.createElement('table');
  table.className = 'isu-table';
  table.classList.toggle('isu-table-compact', density === 'compact');
  table.classList.toggle('isu-table-striped', striped);
  table.classList.toggle('isu-table-bordered', bordered);
  table.classList.toggle('isu-data-table-sticky', stickyHeader);
  const selected = new Set(selectedRows);
  function alignCell(cell, index) {
    if (align[index] === 'right') cell.classList.add('isu-data-table-align-right');
    if (align[index] === 'center') cell.classList.add('isu-data-table-align-center');
  }
  
  if (ariaLabel) {
    table.setAttribute('aria-label', ariaLabel);
  }

  // Add caption if provided
  if (caption) {
    const captionEl = document.createElement('caption');
    captionEl.textContent = caption;
    table.appendChild(captionEl);
  }

  // Create header
  if (headers.length > 0) {
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');

    headers.forEach((header, index) => {
      const th = document.createElement('th');
      th.textContent = header;
      th.setAttribute('scope', 'col');
      alignCell(th, index);
      headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);
  }

  // Create body
  if (loading || (!rows.length && emptyText)) {
    const cell = table.createTBody().insertRow().insertCell();
    cell.colSpan = Math.max(headers.length, 1);
    if (loading) {
      table.setAttribute('aria-busy', 'true');
      cell.append(createSkeleton({ lines: 3 }));
    } else cell.textContent = emptyText;
  } else if (rows.length > 0) {
    const tbody = document.createElement('tbody');

    rows.forEach((row, rowIndex) => {
      const tr = document.createElement('tr');
      if (selected.has(rowIndex)) tr.classList.add('isu-data-table-row-selected');
      
      if (Array.isArray(row)) {
        row.forEach((cell, cellIndex) => {
          const td = document.createElement('td');
          td.textContent = cell;
          alignCell(td, cellIndex);
          tr.appendChild(td);
        });
      } else if (typeof row === 'object') {
        headers.forEach((header, headerIndex) => {
          const td = document.createElement('td');
          td.textContent = row[header] ?? '';
          alignCell(td, headerIndex);
          tr.appendChild(td);
        });
      }

      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
  }

  return table;
}

const DEFAULT_DATA_TABLE_LABELS = {
  search: 'Tabloda ara…',
  emptyTitle: 'Sonuç bulunamadı',
  emptyDescription: 'Arama kriterinize uyan kayıt yok.',
  noDataTitle: 'Veri yok',
  noDataDescription: 'Henüz hiç kayıt bulunmuyor.',
  rowsPerPage: 'Sayfa başına',
  range: (from, to, total) => `${from}-${to} / ${total}`,
  prev: 'Önceki sayfa',
  next: 'Sonraki sayfa',
  selectAll: 'Tümünü seç',
  selectRow: 'Satırı seç',
};

let dataTableUid = 0;

/**
 * @template {object} [Row=Record<string, unknown>]
 * @typedef {object} DataTableColumn
 * @property {boolean} [hidden] Initially hidden.
 * @property {string} key Row property shown in the column.
 * @property {string} label Header text.
 * @property {boolean} [sortable] Defaults to the table's `sortable`.
 * @property {(a: Row, b: Row, dir: 'asc' | 'desc') => number} [sortFn]
 * @property {(row: Row) => string | number | Element | null | undefined} [render] Custom cell; strings are inserted as text.
 * @property {'left' | 'center' | 'right'} [align]
 * @property {number} [width] Pixels.
 * @property {number} [minWidth] Pixels, when resizing.
 * @property {boolean} [resizable] Defaults to the table's `resizable`.
 */

/**
 * @typedef {object} DataTableSort
 * @property {string} key
 * @property {'asc' | 'desc'} dir
 */

/**
 * @typedef {object} DataTableLabels
 * @property {string} [search]
 * @property {string} [emptyTitle]
 * @property {string} [emptyDescription]
 * @property {string} [noDataTitle]
 * @property {string} [noDataDescription]
 * @property {string} [rowsPerPage]
 * @property {(from: number, to: number, total: number) => string} [range]
 * @property {string} [prev]
 * @property {string} [next]
 * @property {string} [selectAll]
 * @property {string} [selectRow]
 */

/**
 * @template {object} [Row=Record<string, unknown>]
 * @typedef {object} DataTableOptions
 * @property {DataTableColumn<Row>[]} [columns=[]]
 * @property {Row[]} [rows=[]]
 * @property {string | ((row: Row, index: number) => string | number)} [rowKey='id'] Stable row id (selection).
 * @property {boolean} [sortable=true]
 * @property {boolean} [searchable=false] Shows a search box.
 * @property {(row: Row, query: string) => boolean} [searchFn] Defaults to a case-insensitive match on the column values.
 * @property {number} [pageSize=0] Rows per page; 0 disables paging.
 * @property {number[]} [pageSizeOptions=[10, 20, 50]]
 * @property {boolean | 'single' | 'multiple'} [selectable=false] `multiple` adds a select-all checkbox, `single` uses radios.
 * @property {boolean} [stickyHeader=false]
 * @property {'comfortable' | 'compact'} [density='comfortable']
 * @property {boolean} [striped]
 * @property {boolean} [bordered]
 * @property {boolean} [loading]
 * @property {boolean} [resizable=false] Draggable column widths.
 * @property {string} [caption='']
 * @property {string} [ariaLabel='']
 * @property {{ icon?: string | Element, title?: string, description?: string, actions?: Element | Element[] }} [emptyState] Overrides the empty-state texts.
 * @property {DataTableSort | null} [defaultSort=null]
 * @property {number} [defaultPage=1]
 * @property {string} [defaultSearch='']
 * @property {Array<string | number>} [defaultSelected=[]] Row ids.
 * @property {DataTableLabels} [labels] Overrides the built-in (Turkish by default) texts.
 * @property {(sort: DataTableSort | null) => void} [onSort]
 * @property {(page: number) => void} [onPageChange]
 * @property {(query: string) => void} [onSearch]
 * @property {(rows: Row[]) => void} [onSelectionChange]
 * @property {(row: Row, rowId: string) => void} [onRowClick]
 * @property {(row: Row, rowId: string, event: MouseEvent|KeyboardEvent) => void} [onRowContextMenu] Call preventDefault when handled.
 * @property {(key: string, width: number) => void} [onColumnResize]
 */

/**
 * @template {object} [Row=Record<string, unknown>]
 * @typedef {object} DataTableInstance
 * @property {() => Row[]} getSelectedRows
 * @property {() => void} clearSelection
 * @property {() => DataTableSort | null} getSort
 * @property {(sort: DataTableSort | null) => void} setSort
 * @property {() => number} getPage
 * @property {(page: number) => void} setPage
 * @property {() => Record<string, number>} getColumnWidths
 * @property {(key: string, visible: boolean) => void} setColumnVisibility
 * @property {() => string[]} getVisibleColumns
 * @property {(busy: boolean) => void} setLoading
 * @property {(key: string, width: number) => void} setColumnWidth
 * @property {() => string} getSearch
 * @property {(query: string) => void} setSearch
 */

/**
 * Client-side data table: sorting, search, paging, selection and resizable columns.
 * @template {object} [Row=Record<string, unknown>]
 * @param {DataTableOptions<Row>} [options]
 * @returns {HTMLDivElement & DataTableInstance<Row>}
 */
export function createDataTable({
  columns = [],
  rows = [],
  rowKey = 'id',
  sortable = true,
  searchable = false,
  searchFn,
  pageSize = 0,
  pageSizeOptions = [10, 20, 50],
  selectable = false,
  stickyHeader = false,
  density = 'comfortable',
  striped = false,
  bordered = false,
  loading = false,
  resizable = false,
  caption = '',
  ariaLabel = '',
  emptyState,
  defaultSort = null,
  defaultPage = 1,
  defaultSearch = '',
  defaultSelected = [],
  labels,
  onSort,
  onPageChange,
  onSearch,
  onSelectionChange,
  onRowClick,
  onRowContextMenu,
  onColumnResize,
} = {}) {
  const localized = Object.fromEntries(
    Object.entries(DEFAULT_DATA_TABLE_LABELS).map(([key, value]) => [key, message(`table.${key}`, value)]),
  );
  const L = { ...localized, ...(labels || {}) };
  const uid = ++dataTableUid;

  const root = document.createElement('div');
  root.className = [
    'isu-data-table',
    density === 'compact' ? 'isu-data-table-compact' : '',
  ].filter(Boolean).join(' ');

  let currentSort = defaultSort ? { ...defaultSort } : null;
  let currentPage = defaultPage;
  let currentPageSize = pageSize || 0;
  let currentSearch = defaultSearch;
  const selected = new Set(defaultSelected.map(String));

  const rowIdMap = new Map();
  rows.forEach((row, idx) => {
    const id = typeof rowKey === 'function'
      ? rowKey(row, idx)
      : (row && row[rowKey] != null ? row[rowKey] : idx);
    rowIdMap.set(row, String(id));
  });
  const idFor = (row) => rowIdMap.get(row);

  function getFilteredSortedRows() {
    let result = rows.slice();
    const trimmed = currentSearch.trim();
    if (trimmed) {
      if (searchFn) {
        result = result.filter((row) => searchFn(row, trimmed));
      } else {
        const q = trimmed.toLowerCase();
        result = result.filter((row) => columns.some((col) => {
          const v = row[col.key];
          return v != null && String(v).toLowerCase().includes(q);
        }));
      }
    }
    if (currentSort) {
      const { key, dir } = currentSort;
      const col = columns.find((c) => c.key === key);
      const sortFn = col && typeof col.sortFn === 'function' ? col.sortFn : null;
      result.sort((a, b) => {
        if (sortFn) return sortFn(a, b, dir);
        const av = a[key];
        const bv = b[key];
        if (av == null && bv == null) return 0;
        if (av == null) return 1;
        if (bv == null) return -1;
        if (typeof av === 'number' && typeof bv === 'number') {
          return dir === 'asc' ? av - bv : bv - av;
        }
        const cmp = String(av).localeCompare(String(bv), 'tr');
        return dir === 'asc' ? cmp : -cmp;
      });
    }
    return result;
  }

  function getPagedRows(allRows) {
    if (!currentPageSize) {
      return {
        rows: allRows,
        total: allRows.length,
        from: allRows.length ? 1 : 0,
        to: allRows.length,
        page: 1,
        pageCount: 1,
      };
    }
    const total = allRows.length;
    const pageCount = Math.max(1, Math.ceil(total / currentPageSize));
    const page = Math.max(1, Math.min(currentPage, pageCount));
    const start = (page - 1) * currentPageSize;
    const end = Math.min(start + currentPageSize, total);
    return {
      rows: allRows.slice(start, end),
      total,
      from: total ? start + 1 : 0,
      to: end,
      page,
      pageCount,
    };
  }

  let searchbarEl = null;
  if (searchable) {
    const toolbar = document.createElement('div');
    toolbar.className = 'isu-data-table-toolbar';
    searchbarEl = createSearchbar({
      placeholder: L.search,
      value: currentSearch,
      debounce: 200,
      ariaLabel: L.search,
      onInput: (val) => {
        currentSearch = val;
        currentPage = 1;
        refreshRows();
        if (typeof onSearch === 'function') onSearch(val);
      },
      onClear: () => {
        currentSearch = '';
        currentPage = 1;
        refreshRows();
        if (typeof onSearch === 'function') onSearch('');
      },
    });
    toolbar.appendChild(searchbarEl);
    root.appendChild(toolbar);
  }

  const scrollWrap = document.createElement('div');
  scrollWrap.className = 'isu-data-table-scroll';

  const table = document.createElement('table');
  table.className = [
    'isu-data-table-table',
    striped ? 'isu-table-striped' : '',
    bordered ? 'isu-table-bordered' : '',
    stickyHeader ? 'isu-data-table-sticky' : '',
    resizable ? 'isu-data-table-resizable' : '',
  ].filter(Boolean).join(' ');
  if (ariaLabel) table.setAttribute('aria-label', ariaLabel);
  if (caption) {
    const cap = document.createElement('caption');
    cap.textContent = caption;
    table.appendChild(cap);
  }

  const columnWidths = new Map();
  columns.forEach((col) => {
    if (col.width && /^\d+px$/i.test(String(col.width))) {
      columnWidths.set(col.key, parseInt(String(col.width), 10));
    }
  });

  const hidden = new Set(columns.filter(col => col.hidden).map(col => col.key));
  if (columns.length && columns.every(col => hidden.has(col.key))) hidden.delete(columns[0].key);
  let visibleColumns = columns.filter(col => !hidden.has(col.key));
  let colgroupEl = null;
  function renderColgroup() {
    if (!resizable) return;
    colgroupEl?.remove();
    colgroupEl = document.createElement('colgroup');
    if (selectable) {
      const cSel = document.createElement('col');
      cSel.dataset.colKey = '__select';
      cSel.style.width = '2.25rem';
      colgroupEl.appendChild(cSel);
    }
    visibleColumns.forEach((col) => {
      const cEl = document.createElement('col');
      cEl.dataset.colKey = col.key;
      if (columnWidths.has(col.key)) {
        cEl.style.width = `${columnWidths.get(col.key)}px`;
      } else if (col.width) {
        cEl.style.width = col.width;
      }
      colgroupEl.appendChild(cEl);
    });
    table.insertBefore(colgroupEl, table.tHead);
  }
  renderColgroup();

  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');
  table.appendChild(thead);
  table.appendChild(tbody);
  scrollWrap.appendChild(table);
  root.appendChild(scrollWrap);

  let widthsLocked = false;
  function lockAllColumnWidths() {
    if (widthsLocked || !colgroupEl) return;
    const headerRow = thead.querySelector('tr');
    if (!headerRow) return;
    const ths = headerRow.querySelectorAll(':scope > th');
    const cols = colgroupEl.querySelectorAll('col');
    let anyMeasured = false;
    ths.forEach((thEl, idx) => {
      const cEl = cols[idx];
      if (!cEl) return;
      const w = thEl.getBoundingClientRect().width;
      if (w > 0) {
        cEl.style.width = `${Math.round(w)}px`;
        anyMeasured = true;
        const key = cEl.dataset.colKey;
        if (key && key !== '__select') {
          columnWidths.set(key, Math.round(w));
        }
      }
    });
    if (anyMeasured) {
      // Switch table to natural width so growing one column doesn't shrink others.
      table.style.width = 'auto';
      widthsLocked = true;
    }
  }

  function attachResize(handle, col, th) {
    let startX = 0;
    let startWidth = 0;

    function move(clientX) {
      const minW = col.minWidth || 60;
      const newWidth = Math.max(minW, startWidth + (clientX - startX));
      columnWidths.set(col.key, newWidth);
      if (colgroupEl) {
        const cEl = Array.from(colgroupEl.children).find(el => el.dataset.colKey === col.key);
        if (cEl) cEl.style.width = `${newWidth}px`;
      }
    }

    function onMouseMove(e) { move(e.clientX); }
    function onTouchMove(e) {
      if (e.touches[0]) {
        move(e.touches[0].clientX);
        e.preventDefault();
      }
    }
    function finish() {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', finish);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', finish);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      root.classList.remove('isu-data-table-resizing');
      const finalWidth = columnWidths.get(col.key);
      if (finalWidth != null && finalWidth !== startWidth
        && typeof onColumnResize === 'function') {
        onColumnResize(col.key, finalWidth);
      }
    }
    function start(clientX, e) {
      e.preventDefault();
      e.stopPropagation();
      lockAllColumnWidths();
      startX = clientX;
      startWidth = th.getBoundingClientRect().width;
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      root.classList.add('isu-data-table-resizing');
    }

    handle.addEventListener('mousedown', (e) => {
      start(e.clientX, e);
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', finish);
    });
    handle.addEventListener('touchstart', (e) => {
      if (!e.touches[0]) return;
      start(e.touches[0].clientX, e);
      document.addEventListener('touchmove', onTouchMove, { passive: false });
      document.addEventListener('touchend', finish);
    }, { passive: false });
    // Swallow click so it doesn't bubble to sort button
    handle.addEventListener('click', (e) => e.stopPropagation());
  }

  const emptyHost = document.createElement('div');
  emptyHost.className = 'isu-data-table-empty';
  emptyHost.hidden = true;
  root.appendChild(emptyHost);

  let footerEl = null;
  if (pageSize) {
    footerEl = document.createElement('div');
    footerEl.className = 'isu-data-table-footer';
    root.appendChild(footerEl);
  }

  function getSelectedRows() {
    return rows.filter((row) => selected.has(idFor(row)));
  }

  function renderHead() {
    thead.innerHTML = '';
    const tr = document.createElement('tr');

    if (selectable === 'multiple') {
      const th = document.createElement('th');
      th.className = 'isu-data-table-checkbox-col';
      th.scope = 'col';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.setAttribute('aria-label', L.selectAll);
      cb.addEventListener('change', () => {
        const visibleIds = getFilteredSortedRows().map(idFor);
        if (cb.checked) visibleIds.forEach((id) => selected.add(id));
        else visibleIds.forEach((id) => selected.delete(id));
        syncSelection();
        if (typeof onSelectionChange === 'function') {
          onSelectionChange(getSelectedRows());
        }
      });
      th.appendChild(cb);
      tr.appendChild(th);
    } else if (selectable === 'single') {
      const th = document.createElement('th');
      th.className = 'isu-data-table-checkbox-col';
      th.scope = 'col';
      th.setAttribute('aria-hidden', 'true');
      tr.appendChild(th);
    }

    visibleColumns.forEach((col) => {
      const th = document.createElement('th');
      th.scope = 'col';
      if (col.align) th.classList.add(`isu-data-table-align-${col.align}`);
      // Width is owned by <colgroup> when resizable; otherwise apply to th.
      if (!resizable && col.width) th.style.width = col.width;
      const canResize = resizable && col.resizable !== false;
      if (canResize) th.classList.add('isu-data-table-th-resizable');

      const canSort = sortable && col.sortable === true;

      if (canSort) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'isu-data-table-sort';
        const isCurrent = currentSort && currentSort.key === col.key;
        if (isCurrent) {
          btn.classList.add(currentSort.dir === 'asc'
            ? 'isu-data-table-sort-asc'
            : 'isu-data-table-sort-desc');
          th.setAttribute('aria-sort',
            currentSort.dir === 'asc' ? 'ascending' : 'descending');
        } else {
          th.setAttribute('aria-sort', 'none');
        }
        const labelSpan = document.createElement('span');
        labelSpan.textContent = col.label;
        const arrow = document.createElement('span');
        arrow.className = 'isu-data-table-sort-icon';
        arrow.setAttribute('aria-hidden', 'true');
        if (isCurrent) {
          arrow.textContent = currentSort.dir === 'asc' ? '↑' : '↓';
        } else {
          arrow.textContent = '⇅';
        }
        btn.appendChild(labelSpan);
        btn.appendChild(arrow);
        btn.addEventListener('click', () => {
          if (!currentSort || currentSort.key !== col.key) {
            currentSort = { key: col.key, dir: 'asc' };
          } else if (currentSort.dir === 'asc') {
            currentSort = { key: col.key, dir: 'desc' };
          } else {
            currentSort = null;
          }
          currentPage = 1;
          const index = th.cellIndex;
          const restore = document.activeElement === btn;
          renderHead();
          if (restore) thead.rows[0].cells[index].querySelector('button').focus();
          refreshRows();
          if (typeof onSort === 'function') onSort(currentSort);
        });
        th.appendChild(btn);
      } else {
        const labelSpan = document.createElement('span');
        labelSpan.textContent = col.label;
        th.appendChild(labelSpan);
      }

      if (canResize) {
        const handle = document.createElement('div');
        handle.className = 'isu-data-table-resize-handle';
        handle.setAttribute('aria-hidden', 'true');
        handle.title = t('table.resize', 'Genişliği değiştirmek için sürükleyin');
        attachResize(handle, col, th);
        th.appendChild(handle);
      }

      tr.appendChild(th);
    });
    thead.appendChild(tr);
  }

  function syncSelection(filtered = getFilteredSortedRows()) {
    if (!selectable) return;
    const all = thead.querySelector('.isu-data-table-checkbox-col input');
    if (all) {
      all.checked = filtered.length > 0 && filtered.every(row => selected.has(idFor(row)));
      all.indeterminate = !all.checked && filtered.some(row => selected.has(idFor(row)));
    }
    for (const tr of tbody.rows) {
      const checked = selected.has(tr.dataset.rowId);
      tr.classList.toggle('isu-data-table-row-selected', checked);
      tr.cells[0].firstElementChild.checked = checked;
    }
  }

  function renderBody() {
    tbody.innerHTML = '';
    const allRows = getFilteredSortedRows();
    const { rows: pageRows, total } = getPagedRows(allRows);

    root.setAttribute('aria-busy', String(loading));
    if (loading || total === 0) {
      scrollWrap.style.display = 'none';
      if (footerEl) footerEl.style.display = 'none';
      emptyHost.hidden = false;
      emptyHost.replaceChildren();
      if (loading) {
        emptyHost.append(createSkeleton({ lines: 3 }));
        return allRows;
      }
      const isFiltered = currentSearch.trim().length > 0;
      const opts = emptyState || {};
      emptyHost.appendChild(createEmptyState({
        icon: opts.icon || '📋',
        title: opts.title || (isFiltered ? L.emptyTitle : L.noDataTitle),
        description: opts.description || (isFiltered ? L.emptyDescription : L.noDataDescription),
        actions: opts.actions,
      }));
      return allRows;
    }
    scrollWrap.style.display = '';
    if (footerEl) footerEl.style.display = '';
    emptyHost.hidden = true;

    pageRows.forEach((row) => {
      const rowId = idFor(row);
      const tr = document.createElement('tr');
      tr.dataset.rowId = rowId;

      if (selectable) {
        const td = document.createElement('td');
        td.className = 'isu-data-table-checkbox-col';
        const cb = document.createElement('input');
        cb.type = selectable === 'single' ? 'radio' : 'checkbox';
        if (selectable === 'single') cb.name = `isu-data-table-radio-${uid}`;
        cb.setAttribute('aria-label', L.selectRow);
        cb.addEventListener('change', (e) => {
          e.stopPropagation();
          if (selectable === 'single') {
            selected.clear();
            if (cb.checked) selected.add(rowId);
          } else if (cb.checked) {
            selected.add(rowId);
          } else {
            selected.delete(rowId);
          }
          syncSelection();
          if (typeof onSelectionChange === 'function') {
            onSelectionChange(getSelectedRows());
          }
        });
        td.appendChild(cb);
        tr.appendChild(td);
      }

      visibleColumns.forEach((col) => {
        const td = document.createElement('td');
        renderCell(td, col, row);
        tr.appendChild(td);
      });

      if (onRowContextMenu) {
        // Plain rows need a keyboard target. Reuse a cell control when present.
        const controls = tr.querySelectorAll('button, a[href], input, select, textarea, [tabindex]');
        const hasTabStop = Array.from(controls).some(control =>
          control.tabIndex >= 0 && !control.matches(':disabled, input[type=hidden]') &&
          !control.closest('[hidden], [inert]'));
        if (!hasTabStop) tr.tabIndex = 0;
        tr.addEventListener('contextmenu', event => onRowContextMenu(row, rowId, event));
        tr.addEventListener('keydown', event => {
          if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
            onRowContextMenu(row, rowId, event);
          }
        });
      }
      if (typeof onRowClick === 'function') {
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', (e) => {
          if (e.target.closest('input, button, a, select, textarea, label, .isu-menu-root, .isu-data-table-sort')) return;
          onRowClick(row, rowId);
        });
      }

      tbody.appendChild(tr);
    });
    syncSelection(allRows);
    return allRows;
  }

  function renderFooter(allRows = getFilteredSortedRows()) {
    if (!footerEl) return;
    const focused = footerEl.contains(document.activeElement) ? document.activeElement : null;
    const focusedIndex = Array.from(footerEl.querySelectorAll('button')).indexOf(focused);
    footerEl.replaceChildren();
    const { total, from, to, page, pageCount } = getPagedRows(allRows);

    if (pageSizeOptions && pageSizeOptions.length > 1) {
      const sizeWrap = document.createElement('label');
      sizeWrap.className = 'isu-data-table-page-size';
      const sizeLabel = document.createElement('span');
      sizeLabel.textContent = L.rowsPerPage;
      const select = document.createElement('select');
      pageSizeOptions.forEach((opt) => {
        const o = document.createElement('option');
        o.value = String(opt);
        o.textContent = String(opt);
        if (opt === currentPageSize) o.selected = true;
        select.appendChild(o);
      });
      select.addEventListener('change', () => {
        currentPageSize = parseInt(select.value, 10);
        currentPage = 1;
        refreshRows();
      });
      sizeWrap.appendChild(sizeLabel);
      sizeWrap.appendChild(select);
      footerEl.appendChild(sizeWrap);
    }

    const summary = document.createElement('span');
    summary.className = 'isu-data-table-summary';
    summary.textContent = L.range(from, to, total);
    footerEl.appendChild(summary);

    const ctrls = document.createElement('div');
    ctrls.className = 'isu-data-table-page-controls';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'isu-data-table-page-btn';
    prevBtn.setAttribute('aria-label', L.prev);
    prevBtn.innerHTML = '<span aria-hidden="true">‹</span>';
    prevBtn.disabled = page <= 1;
    prevBtn.addEventListener('click', () => {
      currentPage = Math.max(1, page - 1);
      refreshRows();
      if (typeof onPageChange === 'function') onPageChange(currentPage);
    });
    ctrls.appendChild(prevBtn);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'isu-data-table-page-btn';
    nextBtn.setAttribute('aria-label', L.next);
    nextBtn.innerHTML = '<span aria-hidden="true">›</span>';
    nextBtn.disabled = page >= pageCount;
    nextBtn.addEventListener('click', () => {
      currentPage = Math.min(pageCount, page + 1);
      refreshRows();
      if (typeof onPageChange === 'function') onPageChange(currentPage);
    });
    ctrls.appendChild(nextBtn);

    footerEl.appendChild(ctrls);
    if (focusedIndex >= 0) {
      const target = ctrls.children[focusedIndex];
      (target.disabled ? ctrls.querySelector('button:enabled') : target)?.focus();
    } else if (focused) footerEl.querySelector('select')?.focus();
  }

  function refreshRows() {
    renderFooter(renderBody());
  }

  renderHead();
  refreshRows();

  root.getSelectedRows = getSelectedRows;
  root.clearSelection = () => {
    selected.clear();
    syncSelection();
  };
  root.getSort = () => (currentSort ? { ...currentSort } : null);
  root.setSort = (s) => {
    currentSort = s ? { ...s } : null;
    currentPage = 1;
    renderHead();
    refreshRows();
  };
  root.getPage = () => currentPage;
  root.setPage = (p) => {
    currentPage = p;
    refreshRows();
  };
  root.getColumnWidths = () => {
    const out = {};
    columnWidths.forEach((v, k) => { out[k] = v; });
    return out;
  };
  root.setColumnWidth = (key, width) => {
    if (!colgroupEl) return;
    lockAllColumnWidths();
    const w = Math.max(20, Number(width) || 0);
    columnWidths.set(key, w);
    const cEl = Array.from(colgroupEl.children).find(el => el.dataset.colKey === key);
    if (cEl) cEl.style.width = `${w}px`;
  };
  root.getVisibleColumns = () => visibleColumns.map(col => col.key);
  root.setColumnVisibility = (key, visible) => {
    if (!columns.some(col => col.key === key) || visible === !hidden.has(key)) return;
    if (!visible && visibleColumns.length === 1) return;
    if (visible) hidden.delete(key);
    else hidden.add(key);
    visibleColumns = columns.filter(col => !hidden.has(col.key));
    renderColgroup();
    renderHead();
    renderBody();
  };
  root.setLoading = (busy) => {
    loading = busy;
    renderBody();
  };
  root.getSearch = () => currentSearch;
  root.setSearch = (q) => {
    currentSearch = q;
    currentPage = 1;
    if (searchbarEl) {
      const input = searchbarEl.querySelector('.isu-searchbar-input');
      if (input) input.value = q;
      searchbarEl.classList.toggle('has-value', !!q);
    }
    refreshRows();
  };

  return root;
}
