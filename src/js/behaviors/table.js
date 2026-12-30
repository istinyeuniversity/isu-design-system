// Use the same text/Element contract for computed cells in all three tables.
export function renderCell(cell, column, row) {
  if (column.align) cell.classList.add('isu-data-table-align-' + column.align);
  const custom = typeof column.render === 'function';
  const content = custom ? column.render(row) : row[column.key];
  if (custom && content instanceof Element) cell.replaceChildren(content);
  else cell.textContent = content == null ? '' : String(content);
}
