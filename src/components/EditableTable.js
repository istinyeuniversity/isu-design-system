import { createTable } from './Table.js';
import { createButton } from './Button.js';
import { createInput, createSelect } from './Input.js';
import { createPagination } from './Navigation.js';
import { editKey } from '../js/behaviors/edit.js';
import { pageRows, renderCell, sortHeader } from '../js/behaviors/table.js';
import { compareDecimal, editorValue, equivalent, moveCell, orderRows } from '../js/behaviors/editable.js';
import { t } from '../js/config.js';

/**
 * @typedef {string|number|null|boolean} EditableValue
 * @typedef {Record<string, EditableValue>} EditableRow
 * @typedef {string|number} RowKey
 * @typedef {import('./Table.js').DataTableSort} Sort
 * @typedef {{rowKey: RowKey, key: string, original: EditableValue, value: EditableValue}} CellChange
 * @typedef {{rowKey: RowKey, key: string, message: string}} CellError
 * @typedef {object} EditableColumn
 * @property {string} key
 * @property {string} label
 * @property {'text'|'number'|'decimal'|'date'|'select'} [editor] Omit for a read-only column.
 * @property {import('./Input.js').SelectOption[]} [options]
 * @property {boolean} [required]
 * @property {string|number} [min]
 * @property {string|number} [max]
 * @property {number} [maxLength]
 * @property {string|number} [step]
 * @property {'left'|'center'|'right'} [align]
 * @property {number|string} [width]
 * @property {number|string} [minWidth]
 * @property {boolean} [readOnly]
 * @property {boolean} [sortable]
 * @property {'last'|'low'} [nulls] Treat blanks as lowest values or always put them last.
 * @property {'text'|'number'|'decimal'|'date'} [sortType]
 * @property {(a: EditableRow, b: EditableRow, dir: 'asc'|'desc') => number} [sortFn]
 * @property {(value: EditableValue, row: EditableRow) => string|boolean} [validate]
 * @property {(raw: string) => EditableValue} [parse]
 * @property {(row: EditableRow, rowKey: RowKey) => Element|string|number|null} [render]
 * @property {(row: EditableRow) => HTMLInputElement|HTMLSelectElement} [renderEditor]
 * @property {(value: EditableValue) => string} [formatOriginal]
 */

/**
 * @typedef {object} EditableTableOptions
 * @property {EditableColumn[]} [columns]
 * @property {EditableRow[]} [rows]
 * @property {() => EditableRow} [newRow]
 * @property {string} [ariaLabel]
 * @property {boolean} [disabled]
 * @property {boolean} [readOnly]
 * @property {'inline'|'cell'} [editMode]
 * @property {string|((row: EditableRow) => RowKey)} [rowKey]
 * @property {(row: EditableRow, column: EditableColumn) => boolean} [canEdit]
 * @property {boolean} [pagination]
 * @property {number} [pageSize] Zero shows all rows.
 * @property {number[]} [pageSizeOptions]
 * @property {boolean} [stickyHeader]
 * @property {number|string} [maxHeight]
 * @property {boolean} [striped]
 * @property {boolean} [animateRows]
 * @property {'compact'|'standard'|'comfortable'} [density]
 * @property {boolean} [loading]
 * @property {string} [error]
 * @property {string} [emptyText]
 * @property {boolean} [showAdd]
 * @property {boolean} [showRemove]
 * @property {boolean} [showSave]
 * @property {boolean} [showCancel]
 * @property {boolean} [showChangeCount]
 * @property {Element} [toolbar]
 * @property {(rows: EditableRow[]) => void} [onChange]
 * @property {(change: CellChange) => void} [onCellEdit]
 * @property {(dirty: boolean) => void} [onDirtyChange]
 * @property {(rows: EditableRow[]) => void|boolean|Promise<void|boolean>} [onSave]
 * @property {(error: unknown) => void} [onSaveError]
 * @property {(count: number) => string} [savedMessage]
 * @property {() => void} [onCancel]
 * @property {(sort: Sort|null) => void} [onSort]
 * @property {(page: number, size: number) => void} [onPageChange]
 * @property {(errors: CellError[]) => void} [onValidationError]
 */

/**
 * @typedef {object} EditableTableInstance
 * @property {() => EditableRow[]} getRows
 * @property {(rows: EditableRow[], options?: {force?: boolean}) => boolean} setRows
 * @property {(row?: EditableRow) => void} addRow
 * @property {(index: number) => void} removeRow Source index, independent of visual order.
 * @property {() => {cells: CellChange[], added: EditableRow[], removed: EditableRow[]}} getChanges
 * @property {() => boolean} isDirty
 * @property {() => boolean} validate
 * @property {() => boolean} save True only on synchronous success. Use saveAsync to await completion.
 * @property {() => Promise<boolean>} saveAsync
 * @property {() => void} cancel
 * @property {(id: RowKey, key: string) => void} resetCell
 * @property {(page: number) => void} setPage
 * @property {(size: number) => void} setPageSize
 * @property {(sort: Sort|null) => void} setSort
 * @property {(readOnly: boolean) => void} setReadOnly
 * @property {(id: RowKey, key: string) => boolean} focusCell
 * @property {() => void} destroy
 */

let errorId = 0;
const length = value => typeof value === 'number' ? value + 'px' : value;
const copy = rows => new Map(Array.from(rows, ([id, row]) => [id, { ...row }]));
const interactive = 'button,a,input,select,textarea,label,summary,[contenteditable],[role="button"],[role="link"]';

/**
 * @param {EditableTableOptions} [options]
 * @returns {HTMLDivElement & EditableTableInstance}
 */
export function createEditableTable(options = {}) {
  const { columns = [], rows = [], rowKey, disabled = false, pagination = false,
    density = 'compact', showAdd = true, showRemove = true, showSave = true, showCancel = true,
    pageSizeOptions = [5, 10, 15, 20, 50, 0], loading, error } = options;
  const grid = options.editMode === 'cell';
  const track = options.showChangeCount ?? grid;
  let { readOnly = false, pageSize = 10 } = options;
  let page = 1;
  let sort = null;
  let sequence = 0;
  let destroyed = false;
  let saving = false;
  let pending;
  let active;
  let dirty = false;
  let listeners;
  const visible = new Map();
  const errors = new Map();
  const blocked = () => destroyed || disabled || saving || loading || !!error;
  const locked = () => blocked() || readOnly;
  const editable = (row, col) => !readOnly && col.editor && !col.readOnly &&
    col.key !== rowKey && (options.canEdit?.({ ...row }, col) ?? true);

  function insert(map, row) {
    const id = typeof rowKey === 'function' ? rowKey({ ...row }) : rowKey ? row[rowKey] : sequence++;
    if ((typeof id !== 'string' && !Number.isFinite(id)) || map.has(id)) {
      throw new TypeError('EditableTable requires unique string or numeric row keys');
    }
    map.set(id, { ...row });
    return id;
  }
  function indexRows(list) {
    const map = new Map();
    for (const row of list) insert(map, row);
    return map;
  }
  let draft = indexRows(rows);
  let saved = copy(draft);
  let order = [...draft.keys()];
  const getRows = () => Array.from(draft.values(), row => ({ ...row }));
  const column = key => columns.find(col => col.key === key);
  const cellChange = (id, key) => ({ rowKey: id, key, original: saved.get(id)?.[key] ?? null, value: draft.get(id)[key] ?? null });
  const modified = (id, col) => saved.has(id) && !equivalent(col, saved.get(id)[col.key], draft.get(id)[col.key]);

  function getChanges() {
    const cells = [], added = [], removed = [];
    for (const [id, row] of draft) {
      if (!saved.has(id)) added.push({ ...row });
      else for (const col of columns) if (modified(id, col)) cells.push(cellChange(id, col.key));
    }
    for (const [id, row] of saved) if (!draft.has(id)) removed.push({ ...row });
    return { cells, added, removed };
  }

  const root = document.createElement('div');
  root.className = 'isu-editable-table';
  const scroll = document.createElement('div');
  scroll.className = 'isu-table-scroll';
  if (options.maxHeight != null) scroll.style.maxHeight = length(options.maxHeight);
  const table = createTable({
    ariaLabel: options.ariaLabel ?? t('editable.label', 'Düzenlenebilir tablo'),
    density: density === 'compact' ? 'compact' : 'comfortable',
    striped: options.striped, stickyHeader: options.stickyHeader,
  });
  if (grid) table.setAttribute('role', 'grid');
  if (density === 'standard') table.dataset.density = density;
  const body = table.createTBody();
  scroll.append(table);
  const footer = document.createElement('div');
  footer.className = 'isu-data-table-footer';
  const actions = document.createElement('div');
  actions.className = 'isu-editable-table-actions';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const count = document.createElement('span');
  count.className = 'isu-badge isu-badge-warning';
  const add = createButton({ label: t('editable.add', 'Satır ekle'), variant: 'outline', onClick: () => addRow() });
  const undo = createButton({ label: grid ? t('editable.undo', 'Değişiklikleri Geri Al') : t('confirm.cancel', 'Vazgeç'),
    variant: grid ? 'error' : 'outline', onClick: cancel });
  const saveButton = createButton({ label: t('editable.save', 'Kaydet'), onClick: save });
  if (options.toolbar instanceof Element) root.append(options.toolbar);
  root.append(scroll);
  if (pagination) root.append(footer);
  root.append(actions);

  function updateButtons(next) {
    saveButton.disabled = undo.disabled = !!locked() || ((grid || track) && !next && !active?.changed);
  }
  function controls() {
    const changes = getChanges();
    const next = !!(changes.cells.length || changes.added.length || changes.removed.length);
    add.disabled = !!locked();
    updateButtons(next);
    count.hidden = !changes.cells.length;
    count.textContent = count.hidden ? '' : changes.cells.length + ' ' + t('editable.count', 'kaydedilmemiş değişiklik');
    root.setAttribute('aria-busy', String(!!(saving || loading)));
    saveButton.setAttribute('aria-busy', String(saving));
    if (dirty !== next) {
      dirty = next;
      options.onDirtyChange?.(dirty);
    }
  }
  function changed() {
    controls();
    status.setAttribute('role', 'status');
    status.textContent = dirty ? t('editable.dirty', 'Kaydedilmemiş değişiklikler var') : '';
    options.onChange?.(getRows());
  }

  function makeField(row, col) {
    const common = { size: 'sm', value: String(row[col.key] ?? '') };
    const choices = col.options || [];
    const field = col.renderEditor?.({ ...row }) ?? (col.editor === 'select'
      ? createSelect({ ...common, options: choices.some(o => o.value === '') ? choices : [{ value: '', label: '—' }, ...choices] })
      : createInput({ ...common, type: col.editor === 'decimal' ? 'text' : col.editor }));
    if (col.editor === 'decimal') field.inputMode = 'decimal';
    if (col.editor === 'text' && Number.isInteger(col.maxLength) && col.maxLength >= 0) field.maxLength = col.maxLength;
    for (const attr of ['min', 'max', 'step']) if (col[attr] != null) field.setAttribute(attr, String(col[attr]));
    if (col.align === 'right') field.classList.add('isu-data-table-align-right');
    field.disabled = !!blocked();
    field.required = !!col.required;
    return field;
  }

  function check(row, col, field = makeField(row, col)) {
    const value = row[col.key] ?? null;
    field.setCustomValidity('');
    let message;
    if (col.required && !String(value ?? '').trim()) message = t('editable.required', 'Bu alan zorunludur.');
    else if (col.editor === 'text' && field.maxLength >= 0 &&
      Math.max(field.value.length, String(value ?? '').length) > field.maxLength) {
      message = t('editable.tooLong', 'Metin çok uzun');
    } else if (col.editor === 'decimal' && value != null && value !== '' &&
      (compareDecimal(value, value) !== 0 || (col.min != null && compareDecimal(value, col.min) < 0) ||
       (col.max != null && compareDecimal(value, col.max) > 0))) {
      message = t('editable.decimal', 'Geçerli bir sayı girin.');
    } else if (value != null && value !== '' && !field.value && ['date', 'number', 'select'].includes(col.editor)) {
      message = t('editable.invalid', 'Geçersiz değer');
    } else {
      const result = col.validate?.(value, { ...row });
      if (result === false) message = t('editable.invalid', 'Geçersiz değer');
      else if (typeof result === 'string') message = result;
    }
    field.setCustomValidity(message || '');
    return message || field.validationMessage;
  }

  function mark(cell, id, col, field) {
    cell.querySelectorAll(':scope > [data-feedback]').forEach(el => el.remove());
    const message = errors.get(id)?.get(col.key);
    const target = field || cell;
    cell.removeAttribute('aria-describedby');
    target.removeAttribute('aria-describedby');
    cell.setAttribute('aria-invalid', String(!!message));
    target.setAttribute('aria-invalid', String(!!message));
    if (message) {
      const help = document.createElement('div');
      help.className = 'isu-form-error';
      help.id = 'isu-cell-error-' + ++errorId;
      help.dataset.feedback = '';
      help.setAttribute('role', 'alert');
      help.textContent = message;
      target.setAttribute('aria-describedby', help.id);
      cell.append(help);
    }
    const highlighted = (grid || track) && modified(id, col);
    cell.toggleAttribute('data-modified', highlighted);
    if (highlighted) {
      const original = saved.get(id)[col.key];
      const originalText = col.formatOriginal?.(original) ?? original ?? '—';
      const label = t('editable.original', 'Orijinal değer') + ': ' + originalText;
      const marker = document.createElement('span');
      marker.dataset.feedback = '';
      marker.className = 'isu-badge isu-badge-warning';
      marker.textContent = '✎';
      marker.title = label;
      const description = document.createElement('span');
      description.className = 'isu-sr-only';
      description.textContent = t('editable.changed', 'değiştirildi, orijinal') + ': ' + originalText;
      marker.append(description);
      cell.append(marker);
    }
  }

  function recordError(id, col, message) {
    if (!errors.has(id)) errors.set(id, new Map());
    if (message) errors.get(id).set(col.key, message);
    else errors.get(id).delete(col.key);
  }

  function display(cell, id, col) {
    renderCell(cell, col, { ...draft.get(id) }, id);
    mark(cell, id, col);
  }

  function write(id, col, value) {
    const row = draft.get(id);
    if (equivalent(col, value, row[col.key])) return false;
    row[col.key] = value;
    const tr = visible.get(id);
    if (tr) columns.forEach((other, i) => {
      if (other === col) return;
      const cell = tr.cells[i];
      const allowed = editable(row, other);
      if (grid) cell.setAttribute('aria-readonly', String(!allowed));
      if (!allowed) display(cell, id, other);
      else if (!grid && !cell.querySelector('input,select')) openField(cell, id, other, tr.sectionRowIndex);
    });
    options.onCellEdit?.(cellChange(id, col.key));
    changed();
    return true;
  }

  function openField(cell, id, col, index) {
    const row = draft.get(id);
    const field = makeField(row, col);
    field.setAttribute('aria-label', grid ? col.label : col.label + ' ' + (index + 1));
    let previous = row[col.key];
    const controller = grid ? new AbortController() : null;
    const listener = { signal: grid ? controller.signal : listeners.signal };
    if (grid) {
      // Preserve the display content's intrinsic size while the editor overlays it.
      const placeholder = document.createElement('div');
      placeholder.dataset.cellDisplay = '';
      placeholder.inert = true;
      placeholder.setAttribute('aria-hidden', 'true');
      cell.querySelectorAll(':scope > [data-feedback]').forEach(el => el.remove());
      placeholder.append(...cell.childNodes);
      cell.append(placeholder, field);
    } else cell.replaceChildren(field);
    mark(cell, id, col, field);

    function inspect() {
      const value = editorValue(field, col);
      const message = check({ ...row, [col.key]: value }, col, field);
      recordError(id, col, message);
      mark(cell, id, col, field);
      return { value, message };
    }
    function finish(revert = false, requireValid = false) {
      if (active?.field !== field) return true;
      const unchanged = revert || !active.touched;
      const result = unchanged ? { value: previous, message: check(row, col, revert ? undefined : field) } : inspect();
      if (unchanged && !revert) {
        recordError(id, col, result.message);
        mark(cell, id, col, field);
      }
      if (!revert && requireValid && result.message) return false;
      active = null;
      controller.abort();
      recordError(id, col, result.message);
      if (!unchanged) write(id, col, result.value);
      display(cell, id, col);
      controls();
      return true;
    }
    field.addEventListener('focus', () => { previous = row[col.key]; }, listener);
    field.addEventListener(field.tagName === 'SELECT' ? 'change' : 'input', () => {
      if (locked() || !editable(row, col)) return;
      if (grid) {
        active.touched = true;
        active.changed = !equivalent(col, editorValue(field, col), previous);
        if (errors.get(id)?.has(col.key)) inspect();
        updateButtons(dirty);
      } else {
        const { value } = inspect();
        write(id, col, value);
        mark(cell, id, col, field);
      }
    }, listener);
    field.addEventListener('keydown', event => {
      if (locked() || event.isComposing) return;
      const action = editKey(event);
      if (grid && event.key === 'Tab') {
        event.stopPropagation();
        const next = moveCell(event, cell);
        if (next) {
          event.preventDefault();
          finish();
          next.focus();
        }
        return;
      }
      if (!action || (field.tagName === 'SELECT' && action === 'commit')) return;
      event.preventDefault();
      event.stopPropagation();
      if (grid) {
        if (finish(action === 'cancel', true)) cell.focus();
      } else if (action === 'cancel') {
        field.value = String(previous ?? '');
        write(id, col, previous);
        inspect();
      } else if (!inspect().message) {
        const fields = Array.from(body.querySelectorAll('input, select'));
        (fields[fields.indexOf(field) + 1] || saveButton).focus();
      }
    }, listener);
    if (grid) {
      active = { field, finish, controller };
      field.addEventListener('blur', () => finish(), listener);
      field.focus();
    }
  }

  function renderRow(id, index) {
    const row = draft.get(id);
    const tr = body.insertRow();
    visible.set(id, tr);
    if (options.animateRows) tr.classList.add('isu-animate-fade-in');
    const listener = { signal: listeners.signal };
    for (const col of columns) {
      const cell = tr.insertCell();
      if (col.align) cell.classList.add('isu-data-table-align-' + col.align);
      if (!grid && editable(row, col)) {
        openField(cell, id, col, index);
        continue;
      }
      display(cell, id, col);
      if (!grid) continue;
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('aria-readonly', String(!editable(row, col)));
      cell.tabIndex = !index && !cell.cellIndex ? 0 : -1;
      const begin = () => {
        if (locked() || !editable(row, col) || active?.field.parentElement === cell) return;
        active?.finish();
        cell.focus();
        openField(cell, id, col, index);
      };
      cell.addEventListener('focus', () => {
        const current = body.querySelector('td[tabindex="0"]');
        if (current) current.tabIndex = -1;
        cell.tabIndex = 0;
      }, listener);
      cell.addEventListener('click', event => {
        if (!event.target.closest(interactive)) begin();
      }, listener);
      cell.addEventListener('keydown', event => {
        if (event.isComposing) return;
        // Keep nested actions reachable between the cell and the next grid stop.
        if (event.target !== cell) {
          if (event.key !== 'Tab' || event.shiftKey || active?.field === event.target ||
              event.target !== Array.from(cell.querySelectorAll(interactive)).at(-1)) return;
        } else if (event.key === 'Tab' && !event.shiftKey && cell.querySelector(interactive)) return;
        if (event.key === 'Enter' || event.key === 'F2') {
          event.preventDefault();
          begin();
          return;
        }
        const next = moveCell(event, cell);
        if (next) {
          event.preventDefault();
          next.focus();
        }
      }, listener);
    }
    if (showRemove && !readOnly) {
      const label = t('editable.remove', 'Satırı sil');
      tr.insertCell().append(createButton({
        label, ariaLabel: label + ' ' + (index + 1), size: 'sm', variant: 'error', disabled: !!blocked(),
        onClick: () => removeRow([...draft.keys()].indexOf(id)),
      }));
    }
  }

  function renderFooter(info) {
    const label = document.createElement('label');
    label.className = 'isu-data-table-page-size';
    const select = createSelect({
      size: 'sm', value: String(pageSize),
      options: [...new Set([...pageSizeOptions, pageSize])].map(n => ({
        value: String(n), label: n ? String(n) : t('editable.all', 'Tümü'),
      })),
    });
    select.addEventListener('change', () => {
      setPageSize(Number(select.value));
      footer.querySelector('select')?.focus();
    }, { signal: listeners.signal });
    label.append(t('table.rowsPerPage', 'Sayfa başına'), select);
    const summary = document.createElement('span');
    summary.className = 'isu-data-table-summary';
    summary.textContent = t('table.range', (a,b,n) => a + '-' + b + ' / ' + n, info.from, info.to, info.total);
    function navigate(next) {
      setPage(next);
      footer.querySelector('[aria-current="page"]')?.focus();
    }
    const nav = createPagination({ size: 'sm', current: page, total: info.pageCount, maxVisible: 3, onPageChange: navigate });
    nav.prepend(createButton({ label: '«', ariaLabel: t('editable.first', 'İlk sayfa'), variant: 'ghost',
      size: 'sm', disabled: page === 1, onClick: () => navigate(1) }));
    nav.append(createButton({ label: '»', ariaLabel: t('editable.last', 'Son sayfa'), variant: 'ghost',
      size: 'sm', disabled: page === info.pageCount, onClick: () => navigate(info.pageCount) }));
    footer.replaceChildren(label, summary, nav);
    footer.inert = !!blocked();
  }

  function render() {
    listeners?.abort();
    listeners = new AbortController();
    visible.clear();
    if (grid) table.setAttribute('aria-readonly', String(!!locked()));
    body.replaceChildren();
    table.tHead?.remove();
    const head = table.createTHead().insertRow();
    function heading(label) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
      return th;
    }
    for (const col of columns) {
      const th = heading(col.label);
      if (col.width != null) th.style.width = length(col.width);
      if (col.minWidth != null) th.style.minWidth = length(col.minWidth);
      if (col.align) th.classList.add('isu-data-table-align-' + col.align);
      if (col.sortable) {
        const button = sortHeader(th, col, sort, next => {
          const restore = document.activeElement === button;
          setSort(next);
          if (restore) table.tHead.rows[0].cells[columns.indexOf(col)].querySelector('button').focus();
        });
        button.disabled = !!blocked();
      }
    }
    if (!readOnly && showRemove) heading(t('editable.actions', 'İşlemler'));
    const info = pageRows(order, page, pagination ? pageSize : 0);
    page = info.page;
    if (loading || error || !info.rows.length) {
      const cell = body.insertRow().insertCell();
      cell.colSpan = head.cells.length || 1;
      cell.className = 'isu-data-table-empty';
      cell.setAttribute('role', error ? 'alert' : 'status');
      cell.textContent = error || (loading ? t('common.loading','Yükleniyor') : options.emptyText ?? t('table.noDataTitle','Veri yok'));
    } else info.rows.forEach(renderRow);
    if (pagination) renderFooter(info);
    actions.replaceChildren();
    if (!readOnly && showAdd) actions.append(add);
    actions.append(status);
    if (track && !readOnly) actions.append(count);
    if (!readOnly && showCancel) actions.append(undo);
    if (!readOnly && showSave) actions.append(saveButton);
    controls();
  }

  function reorder() {
    order = [...draft.keys()];
    if (!sort) return;
    const ids = new Map(Array.from(draft, ([id, row]) => [row, id]));
    order = orderRows([...ids.keys()], column(sort.key), sort.dir).map(row => ids.get(row));
  }
  function setSort(next) {
    if (blocked() || (next && (!column(next.key)?.sortable || !['asc','desc'].includes(next.dir)))) return;
    active?.finish();
    sort = next && { ...next };
    page = 1;
    reorder();
    render();
    options.onSort?.(sort && { ...sort });
  }
  function setPage(next) {
    if (blocked() || !pagination || !Number.isInteger(next)) return;
    active?.finish();
    page = next;
    render();
    options.onPageChange?.(page, pageSize);
  }
  function setPageSize(size) {
    if (!pagination || blocked() || !Number.isInteger(size) || size < 0) return;
    pageSize = size;
    setPage(1);
  }
  function pageOf(id) {
    return pagination && pageSize ? Math.floor(order.indexOf(id) / pageSize) + 1 : 1;
  }
  function focusCell(id, key) {
    if (blocked() || !draft.has(id) || !column(key)) return false;
    active?.finish();
    if (!visible.has(id)) setPage(pageOf(id));
    const cell = visible.get(id).cells[columns.indexOf(column(key))];
    const target = grid ? cell : cell.querySelector('input, select') || cell;
    if (!grid && target === cell) cell.tabIndex = -1;
    target.focus();
    return true;
  }
  function addRow(row) {
    if (locked() || !showAdd) return;
    row ??= options.newRow?.() ?? {};
    active?.finish();
    const id = insert(draft, row);
    reorder();
    page = pageOf(id);
    render();
    visible.get(id).querySelector('[role="gridcell"],input,select,button')?.focus();
    changed();
  }
  function removeRow(index) {
    if (locked() || !showRemove) return;
    const id = [...draft.keys()][index];
    if (!draft.has(id)) return;
    active?.finish();
    const position = visible.get(id)?.sectionRowIndex ?? 0;
    draft.delete(id);
    errors.delete(id);
    order.splice(order.indexOf(id), 1);
    render();
    (body.rows[Math.min(position, body.rows.length - 1)]?.querySelector('[role="gridcell"],input,select,button') || add).focus();
    changed();
  }
  function resetCell(id, key) {
    const col = column(key);
    if (locked() || !col || !saved.has(id) || !draft.has(id) || !editable(draft.get(id), col)) return;
    active?.finish();
    errors.get(id)?.delete(key);
    write(id, col, saved.get(id)[key]);
    render();
  }
  function setRows(list, { force = false } = {}) {
    if (destroyed || saving || (!force && (dirty || active?.changed))) return false;
    const next = indexRows(list);
    active?.controller.abort();
    active = null;
    draft = next;
    saved = copy(next);
    errors.clear();
    status.textContent = '';
    reorder();
    render();
    return true;
  }
  function setReadOnly(value) {
    if (destroyed || readOnly === value) return;
    active?.finish();
    readOnly = value;
    render();
  }
  function cancel() {
    if (locked()) return;
    active?.controller.abort();
    active = null;
    draft = copy(saved);
    errors.clear();
    reorder();
    render();
    changed();
    options.onCancel?.();
  }

  function validate() {
    if (locked()) return false;
    active?.finish();
    errors.clear();
    const failures = [];
    for (const id of order) {
      const row = draft.get(id);
      columns.forEach((col, i) => {
        if (!editable(row, col)) return;
        const cell = visible.get(id)?.cells[i];
        const field = !grid && cell ? cell.firstElementChild : undefined;
        const message = check(row, col, field);
        if (message) {
          recordError(id, col, message);
          failures.push({ rowKey: id, key: col.key, message });
        }
        if (cell) mark(cell, id, col, field);
      });
    }
    if (!failures.length) return true;
    const first = failures[0];
    focusCell(first.rowKey, first.key);
    status.setAttribute('role', 'status');
    status.textContent = column(first.key).label + ' — ' + first.message;
    options.onValidationError?.(failures);
    return false;
  }

  function complete(ok, reason) {
    if (destroyed) return false;
    saving = false;
    pending = null;
    if (ok) saved = copy(draft);
    status.textContent = ok ? options.savedMessage?.(saved.size) ?? t('editable.saved', 'Kaydedildi')
      : t('editable.failed', 'Değişiklikler kaydedilemedi.');
    status.setAttribute('role', ok ? 'status' : 'alert');
    render();
    if (!ok) options.onSaveError?.(reason);
    return ok;
  }
  function submit() {
    if (destroyed) return false;
    if (pending) return pending;
    if (!validate()) return false;
    saving = true;
    status.setAttribute('role', 'status');
    status.textContent = t('editable.saving', 'Kaydediliyor…');
    let result;
    try {
      result = options.onSave?.(getRows());
    } catch (err) {
      return complete(false, err);
    }
    if (result && typeof result.then === 'function') {
      pending = Promise.resolve(result).then(value => complete(value !== false, value), err => complete(false, err));
      render();
      return pending;
    }
    return complete(result !== false, result);
  }
  function save() { return submit() === true; }
  function saveAsync() { return Promise.resolve(submit()); }
  function destroy() {
    destroyed = true;
    active?.controller.abort();
    active = null;
    listeners.abort();
    visible.clear();
    root.replaceChildren();
    body.replaceChildren();
    table.tHead?.remove();
    footer.replaceChildren();
  }
  render();
  return Object.assign(root, { getRows, setRows, addRow, removeRow, getChanges, isDirty: () => dirty,
    validate, save, saveAsync, cancel, resetCell, setPage, setPageSize, setSort, setReadOnly, focusCell, destroy });
}
