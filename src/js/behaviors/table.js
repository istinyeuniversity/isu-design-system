// Use the same text/Element contract for computed cells in all three tables.
export function renderCell(cell, column, row, rowKey = undefined) {
  if (column.align) cell.classList.add('isu-data-table-align-' + column.align);
  const custom = typeof column.render === 'function';
  const content = custom ? (rowKey === undefined ? column.render(row) : column.render(row, rowKey)) : row[column.key];
  if (custom && content instanceof Element) cell.replaceChildren(content);
  else cell.textContent = content == null ? '' : String(content);
}

export function pageRows(allRows, currentPage, currentPageSize) {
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

export function sortHeader(th, col, currentSort, onSort) {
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
    onSort(currentSort);
  });
  th.replaceChildren(btn);
  return btn;
}
