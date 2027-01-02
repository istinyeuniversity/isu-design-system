# EditableTable

Use the vanilla factory for local, flat rows. The default inline editor keeps native
Tab navigation, Enter to advance and Escape to restore the value on focus.
Use cell mode for formatted display, a single active editor and keyboard navigation.
See **Data Display → Table → Editable → Quote Items** in Storybook.

## Vanilla JavaScript

```js
import { createEditableTable } from 'isu-design-system';
import 'isu-design-system/dist/isu.css';

const money = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2 });
const table = createEditableTable({
  rows: [{ id: 'line-1', name: 'Tüp', price: '1250.00' }],
  rowKey: 'id', editMode: 'cell', showAdd: false, showRemove: false,
  pagination: true, pageSize: 10, pageSizeOptions: [5, 10, 15, 20, 50, 0],
  stickyHeader: true, maxHeight: '60vh', striped: true, density: 'standard',
  columns: [
    { key: 'name', label: 'Malzeme', editor: 'text', required: true, sortable: true },
    { key: 'price', label: 'Fiyat', editor: 'decimal', min: '0', align: 'right',
      minWidth: 120, sortable: true, required: true,
      render: row => row.price == null ? '—' : money.format(row.price),
      formatOriginal: value => money.format(value) },
  ],
  onSave: async rows => {
    const response = await fetch('/api/items', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rows),
    });
    return response.ok;
  },
});
document.querySelector('#items').append(table);
table.setSort({ key: 'price', dir: 'asc' });
table.focusCell('line-1', 'price');
```

### Editing and validation

- `editor` accepts text, number, decimal, date and select. Omit it or set
  `readOnly` on a column. `canEdit(row, column)` can restrict individual rows or cells.
  Use `readOnly: true` for a viewer with sorting, paging and source inspection.
  `disabled` retains disabled controls for legacy callers.
- `render(row, rowKey)` returns plain text, a number, null or a fresh trusted Element.
  Use textContent for data. Buttons, links, inputs and disclosure summaries
  remain interactive. `renderEditor(row)` returns a fresh native input or select
  initialized with the current value. `parse(raw)` converts editor strings, e.g.
  `raw => raw === '' ? null : raw === 'true'` for a three-state select.
- `decimal` accepts a signed integer or decimal with a comma or dot and stores
  a dot-separated string or null. Use ungrouped input. Comparison and min/max
  checks use digits directly. Formatting only affects display. Use `number`
  for native numeric fields with browser step validation.
- Set `required`, `min`, `max`, text `maxLength` or `validate(value, row)`
  returning true, false or a message. `validate()` checks every editable row,
  changes page and focuses the first error. It returns a boolean.
- In cell mode click, Enter or F2 opens an editor. Enter confirms valid text.
  Escape cancels the active edit. Blur or Tab keeps the draft, including errors
  that must be corrected before saving. Arrow keys, Home, End, Tab and Shift+Tab
  navigate cells outside editors. Native select handles Enter and arrow keys.
- `getRows()` returns copies in source order. `getChanges()` returns
  `{ cells, added, removed }`. Each cell carries rowKey, key, original and value.
  `isDirty()` reflects committed draft edits and structural changes.
  `resetCell(id, key)` restores one saved value. `cancel()` restores the snapshot.
  `addRow(row)` and `removeRow(index)` use source order. Supply unique stable
  string or numeric keys via `rowKey` or a function. A key column is immutable.
  Without one, generated keys start at zero and last until the data is replaced.
- `setRows(rows)` returns false during saves or when edits would be lost.
  Use `setRows(rows, { force: true })` only after resolving a conflict. This
  still refuses replacement while saving. `setReadOnly(boolean)` keeps drafts.
- `save()` retains its boolean contract and returns true only for immediate
  success. For an async handler call `await table.saveAsync()` to get the
  eventual boolean. Use one entry point per submission. Concurrent calls share
  the pending request. A throw, rejection or false leaves the snapshot unchanged.
  `savedMessage(count)` customizes success. Validate permissions and data again
  on the server. The caller owns cancellation of its network requests.

### Presentation and events

Use `sortable: true` on each sortable column. Header clicks cycle ascending,
descending and source order. `setSort(null)` resets. Text uses Turkish collation.
Specify `sortType` for display-only number, decimal, date (ISO) or text columns.
Blanks come last by default. Set column `nulls: 'low'` to sort them first
in ascending order. A custom `sortFn(a, b, dir)`
handles direction and blanks itself. Editing preserves current view order.
`setPage(2)` is one-based and `setPageSize(0)` shows all. Changing size or sort
returns to page one. Column width, minWidth and table maxHeight accept CSS
lengths or numeric pixels. Densities are compact (default), standard and comfortable.
Optional `animateRows` respects reduced motion. Use the normal data-theme attribute for light and dark.

Pass a DOM Element as `toolbar`. Toggle `showAdd`, `showRemove`, `showSave`,
`showCancel`, `showChangeCount` and `pagination` independently. Hiding add/remove
also prevents their programmatic operations. Cell mode enables change markers and
disables clean save/undo buttons. Enable `showChangeCount` for the same behavior
inline. Use `loading`, `error` or `emptyText` for initial data states.

Callbacks include `onChange(rows)`, `onCellEdit(change)`, `onDirtyChange(boolean)`,
`onSave(rows)`, `onSaveError(reason)`, `onCancel()`, `onSort(sort)`,
`onPageChange(page, size)` and `onValidationError(errors)`. Each validation error
contains rowKey, key and message. Call `destroy()` before removing the root.

## React + TypeScript

Keep one instance per mount. Keep the latest save callback in a ref. Report a
conflicting refresh to the parent so it can offer a choice to keep or discard edits.

```tsx
import { useEffect, useRef } from 'react';
import { createEditableTable } from 'isu-design-system';
import 'isu-design-system/dist/isu.css';

type Table = ReturnType<typeof createEditableTable>;
type Rows = ReturnType<Table['getRows']>;
type Props = {
  rows: Rows;
  readOnly: boolean;
  onSave: (rows: Rows) => Promise<void>;
  onConflict: (incoming: Rows) => void;
};

export function Items({ rows, readOnly, onSave, onConflict }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const instance = useRef<Table | null>(null);
  const callbacks = useRef({ onSave, onConflict });
  useEffect(() => { callbacks.current = { onSave, onConflict }; }, [onSave, onConflict]);

  useEffect(() => {
    const table = createEditableTable({
      editMode: 'cell', rowKey: 'id', pagination: true,
      showAdd: false, showRemove: false,
      columns: [
        { key: 'name', label: 'Malzeme', editor: 'text', required: true },
        { key: 'price', label: 'Fiyat', editor: 'decimal', sortable: true },
      ],
      onSave: next => callbacks.current.onSave(next),
    });
    host.current!.append(table);
    instance.current = table;
    return () => {
      table.destroy();
      table.remove();
      instance.current = null;
    };
  }, []);

  useEffect(() => {
    if (instance.current?.setRows(rows) === false) callbacks.current.onConflict(rows);
  }, [rows]);
  useEffect(() => { instance.current?.setReadOnly(readOnly); }, [readOnly]);
  return <div ref={host} />;
}
```

For QuoteItem without an ID omit rowKey. Use the source-order payload from
onSave directly. The story's [example factory](../src/examples/quote-items.js)
demonstrates nullable metadata, source expansion, VAT fallback and formatting.
