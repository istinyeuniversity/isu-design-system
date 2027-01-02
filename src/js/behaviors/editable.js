const collator = new Intl.Collator('tr', { numeric: true, sensitivity: 'base' });

// Compare digits directly so prices never pass through binary floating point.
function decimal(value) {
  const raw = String(value).trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(raw)) return null;
  const [integer, fraction = ''] = raw.replace(/^-/, '').split('.');
  const whole = integer.replace(/^0+(?=\d)/, '');
  const part = fraction.replace(/0+$/, '');
  return { whole, part, negative: raw.startsWith('-') && (whole !== '0' || !!part) };
}

export function compareDecimal(a, b) {
  const x = decimal(a);
  const y = decimal(b);
  if (!x || !y) return x ? -1 : y ? 1 : null;
  if (x.negative !== y.negative) return x.negative ? -1 : 1;
  const digits = (a, b) => a === b ? 0 : a < b ? -1 : 1;
  const diff = x.whole.length - y.whole.length || digits(x.whole, y.whole) || digits(x.part, y.part);
  return diff && x.negative ? -diff : diff;
}

export function equivalent(col, a, b) {
  return a === b || (a == null && b == null) ||
    (['decimal', 'number'].includes(col.editor) && compareDecimal(a, b) === 0);
}

export function orderRows(rows, col, dir) {
  const type = col.sortType ?? col.editor;
  return rows.sort((a, b) => {
    if (col.sortFn) return col.sortFn(a, b, dir);
    const x = a[col.key];
    const y = b[col.key];
    const blank = v => v == null || v === '';
    if (blank(x) || blank(y)) {
      const diff = Number(blank(x)) - Number(blank(y));
      return col.nulls === 'low' && dir === 'asc' ? -diff : diff;
    }
    let diff;
    if (type === 'decimal' || type === 'number') diff = compareDecimal(x, y);
    if (type === 'date') diff = Date.parse(x) - Date.parse(y);
    if (diff == null || Number.isNaN(diff)) diff = collator.compare(String(x), String(y));
    return dir === 'asc' ? diff : -diff;
  });
}

export function editorValue(field, col) {
  if (col.parse) return col.parse(field.value);
  if (col.editor === 'decimal') return field.value.trim().replace(',', '.') || null;
  if (col.editor === 'number') return field.value === '' ? null : field.valueAsNumber;
  return field.value;
}

export function moveCell(event, cell) {
  const row = cell.parentElement;
  const index = cell.cellIndex;
  const adjacent = (tr, i) => tr?.cells[i]?.matches('[role="gridcell"]') ? tr.cells[i] : null;
  const last = tr => tr?.querySelectorAll('[role="gridcell"]');
  switch (event.key) {
    case 'ArrowUp': return adjacent(row.previousElementSibling, index);
    case 'ArrowDown': return adjacent(row.nextElementSibling, index);
    case 'ArrowLeft': return adjacent(row, index - 1);
    case 'ArrowRight': return adjacent(row, index + 1);
    case 'Home': return row.cells[0];
    case 'End': return adjacent(row, last(row).length - 1);
    case 'Tab': {
      if (event.shiftKey) {
        const prev = row.previousElementSibling;
        return adjacent(row, index - 1) || (prev && adjacent(prev, last(prev).length - 1));
      }
      return adjacent(row, index + 1) || adjacent(row.nextElementSibling, 0);
    }
  }
}
