import { createTable } from './Table.js';
import { createButton } from './Button.js';
import { createInput, createSelect } from './Input.js';
import { editKey } from '../js/behaviors/edit.js';
import { renderCell } from '../js/behaviors/table.js';
import { t } from '../js/config.js';

/**
 * @typedef {Record<string, string | number | null>} EditableRow
 * @typedef {object} EditableColumn
 * @property {string} key
 * @property {string} label
 * @property {'text'|'number'|'date'|'select'} [editor] Omit for a read-only column.
 * @property {import('./Input.js').SelectOption[]} [options]
 * @property {boolean} [required]
 * @property {string|number} [min]
 * @property {string|number} [max]
 * @property {number} [maxLength] Text editors only.
 * @property {string|number} [step]
 * @property {'left'|'center'|'right'} [align]
 * @property {(value: string|number|null, row: EditableRow) => string|boolean} [validate]
 * @property {(row: EditableRow) => Element|string|number|null} [render]
 */

/**
 * @typedef {object} EditableTableOptions
 * @property {EditableColumn[]} [columns]
 * @property {EditableRow[]} [rows]
 * @property {() => EditableRow} [newRow]
 * @property {string} [ariaLabel]
 * @property {boolean} [disabled]
 * @property {(rows: EditableRow[]) => void} [onChange]
 * @property {(rows: EditableRow[]) => void|boolean} [onSave] Return false to keep the previous saved snapshot.
 * @property {(count: number) => string} [savedMessage]
 * @property {() => void} [onCancel]
 */

/**
 * @typedef {object} EditableTableInstance
 * @property {() => EditableRow[]} getRows
 * @property {(row?: EditableRow) => void} addRow
 * @property {(index: number) => void} removeRow
 * @property {() => boolean} save
 * @property {() => void} cancel
 */

/**
 * @param {EditableTableOptions} [options]
 * @returns {HTMLDivElement & EditableTableInstance}
 */
export function createEditableTable({
  columns = [], rows = [], newRow = () => ({}), disabled = false,
  ariaLabel = t('editable.label', 'Düzenlenebilir tablo'), onChange, onSave, onCancel, savedMessage,
} = {}) {
  const root = document.createElement('div');
  root.className = 'isu-editable-table';
  const scroll = document.createElement('div');
  scroll.className = 'isu-table-scroll';
  const table = createTable({
    headers: [...columns.map(col => col.label), t('editable.actions', 'İşlemler')],
    align: columns.map(col => col.align), ariaLabel, density: 'compact',
  });
  const body = table.createTBody();
  scroll.append(table);
  const copy = list => list.map(row => ({ ...row }));
  let saved = copy(rows);
  let draft = copy(rows);
  const getRows = () => copy(draft);
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const changed = () => {
    status.textContent = t('editable.dirty', 'Kaydedilmemiş değişiklikler var');
    onChange?.(getRows());
  };

  function validate(field, col, row) {
    const tooLong = col.editor === 'text' && field.maxLength >= 0 &&
      Math.max(field.value.length, String(row[col.key] ?? '').length) > field.maxLength;
    const result = tooLong ? t('editable.tooLong', 'Metin çok uzun') : col.validate?.(row[col.key] ?? null, { ...row });
    const error = result === false ? t('editable.invalid', 'Geçersiz değer') : result;
    field.setCustomValidity(typeof error === 'string' ? error : '');
    field.setAttribute('aria-invalid', String(!field.validity.valid));
  }

  function renderRow(row, index) {
    const tr = body.insertRow();
    const computed = [];
    for (const col of columns) {
      const cell = tr.insertCell();
      if (!col.editor) {
        const update = () => renderCell(cell, col, row);
        computed.push(update);
        update();
        continue;
      }
      const common = { size: 'sm', required: col.required, disabled, value: String(row[col.key] ?? '') };
      const field = col.editor === 'select'
        ? createSelect({ ...common, options: [{ value: '', label: '—' }, ...(col.options || [])] })
        : createInput({ ...common, type: col.editor });
      if (col.editor === 'text' && Number.isInteger(col.maxLength) && col.maxLength >= 0) field.maxLength = col.maxLength;
      for (const attr of ['min', 'max', 'step']) {
        if (col[attr] != null) field.setAttribute(attr, String(col[attr]));
      }
      if (col.align === 'right') field.classList.add('isu-data-table-align-right');
      field.setAttribute('aria-label', col.label + ' ' + (index + 1));
      let previous = field.value;
      field.addEventListener('focus', () => { previous = field.value; });
      field.addEventListener(col.editor === 'select' ? 'change' : 'input', () => {
        row[col.key] = col.editor === 'number' ? (field.value === '' ? null : field.valueAsNumber) : field.value;
        validate(field, col, row);
        computed.forEach(update => update());
        changed();
      });
      field.addEventListener('keydown', event => {
        const action = editKey(event);
        if (!action || (col.editor === 'select' && action === 'commit')) return;
        event.preventDefault();
        event.stopPropagation();
        if (action === 'cancel') {
          field.value = previous;
          field.dispatchEvent(new Event(col.editor === 'select' ? 'change' : 'input', { bubbles: true }));
        } else {
          validate(field, col, row);
          if (!field.reportValidity()) return;
          const fields = Array.from(body.querySelectorAll('input, select'));
          (fields[fields.indexOf(field) + 1] || saveButton).focus();
        }
      });
      cell.append(field);
    }
    const label = t('editable.remove', 'Satırı sil');
    tr.insertCell().append(createButton({
      label, ariaLabel: label + ' ' + (index + 1), size: 'sm', variant: 'error', disabled,
      onClick: () => removeRow(index),
    }));
  }

  function render() {
    body.replaceChildren();
    draft.forEach(renderRow);
    if (!draft.length) {
      const cell = body.insertRow().insertCell();
      cell.colSpan = columns.length + 1;
      cell.textContent = t('table.noDataTitle', 'Veri yok');
    }
  }
  function addRow(row = newRow()) {
    if (disabled) return;
    draft.push({ ...row });
    render();
    body.lastChild.querySelector('input, select, button')?.focus();
    changed();
  }
  function removeRow(index) {
    if (disabled || !draft[index]) return;
    draft.splice(index, 1);
    render();
    (body.rows[Math.min(index, draft.length - 1)]?.querySelector('input, select, button') || add).focus();
    changed();
  }
  function save() {
    if (disabled) return false;
    for (let i = 0; i < draft.length; i++) {
      for (const [j, col] of columns.entries()) {
        if (!col.editor) continue;
        const field = body.rows[i].cells[j].firstElementChild;
        validate(field, col, draft[i]);
        if (!field.reportValidity()) {
          field.focus();
          status.textContent = col.label + ' — ' + field.validationMessage;
          return false;
        }
      }
    }
    if (onSave?.(getRows()) === false) return false;
    saved = getRows();
    status.textContent = savedMessage?.(saved.length) ?? t('editable.saved', 'Kaydedildi');
    return true;
  }
  function cancel() {
    if (disabled) return;
    draft = copy(saved);
    render();
    status.textContent = '';
    onChange?.(getRows());
    onCancel?.();
  }
  const actions = document.createElement('div');
  actions.className = 'isu-editable-table-actions';
  const add = createButton({ label: t('editable.add', 'Satır ekle'), disabled, variant: 'outline', onClick: () => addRow() });
  const saveButton = createButton({ label: t('editable.save', 'Kaydet'), disabled, onClick: save });
  actions.append(add, status, createButton({ label: t('confirm.cancel', 'Vazgeç'), disabled, variant: 'outline', onClick: cancel }), saveButton);
  root.append(scroll, actions);
  render();
  return Object.assign(root, { getRows, addRow, removeRow, save, cancel });
}
