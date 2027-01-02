# Vanilla JS factories and CSS

```ts
import 'isu-design-system/dist/isu.css';
import { createButton, createDataTable } from 'isu-design-system';
// or one module (tree-shaking): import { createModal } from 'isu-design-system/src/components/Modal.js';
```

In a `<script>` tag, `dist/isu.js` exposes everything below on `window.ISU`
and upgrades `data-isu-*` markup on `DOMContentLoaded`.

Every factory takes **one options object** and returns a DOM element.
"Instance" lists methods attached to the returned element. Full option
types, with defaults and descriptions:
`node_modules/isu-design-system/dist/types/components/<Module>.d.ts`.

## Catalog

### Actions

| Export | Module | Returns / instance | Use for |
|---|---|---|---|
| `createButton` | Button | `<button>` | Text button; `variant`, `size`, `loading`, `iconLeft` / `iconRight`, `onClick` |
| `createButtonGroup` | Button | `<div>` | Joined row/column of buttons |
| `createToggleGroup` | Button | `<div>` · getValue, setValue | Single or multi toggle buttons (segmented control) |
| `createIconButton` | IconButton | `<button>` | Icon-only button; `ariaLabel` required; `pressed` for toggles |
| `createFab` | Fab | `<button>` | Floating action button |
| `createChip` | Chip | `<button>` / `<span>` · isSelected, setSelected | Small pill: selectable (`aria-pressed`), or `removable` with a remove button |
| `createCopyLink` | CopyLink | `<div>` · getValue, setValue, copy | URL with copy / open buttons |
| `createPopover` | Popover | `<div>` · open, close, toggle, isOpen | Non-modal dialog. Pass a button or label as `trigger`, plain text or a live element as `content`, optional `placement`, `ariaLabel` and `onOpenChange` |
| `createMenu` | Menu | `<div>` · open, close, toggle, isOpen | Dropdown action menu with optional selected radio items |

### Forms

| Export | Module | Returns / instance | Use for |
|---|---|---|---|
| `createInput` | Input | `<input>` | Text-like input |
| `createTextarea` | Input | `<textarea>` | Multi-line text |
| `createSelect` | Input | `<select>` | Native single select |
| `createCheckbox` | Input | `<label>` | Checkbox with label |
| `createRadio` | Input | `<label>` | Radio with label |
| `createFormGroup` | Input | `<div>` | Label + control + help + error wrapper |
| `createNumberInput` | Input | `<div>` · getValue, setValue | Stepper input with − / + buttons |
| `createPinInput` | Input | `<div>` · getValue, setValue, clear, focus | One-time code (OTP) boxes |
| `createSwitch` | Switch | `<label>` | On/off switch (`role="switch"`) |
| `createSlider` | Slider | `<div>` · getValue, setValue | Range slider |
| `createRating` | Rating | `<div>` · getValue, setValue | Star rating input / display |
| `createDateRangePicker` | DatePicker | `<div>` | [Date range picker](#date-range-picker) |
| `createDatePicker` | DatePicker | `<div>` · getValue, setValue, open, close, destroy | Calendar date picker, ISO `YYYY-MM-DD` values |
| `createCombobox` | Combobox | `<div>` with `.input` and `.select` | [Searchable single choice](#combobox) |
| `createSearchbar` | Searchbar | `<form>` | Search field with debounce, clear and submit |
| `createFileUpload` | FileUpload | `<div>` | Picker and drop area. Optional multiple, accept, maxFiles and maxSize (bytes). getFiles, removeFile, clear, setProgress and setError use File objects |
| `createInlineEdit` | InlineEdit | `<span>` · getValue, setValue, startEdit, disable, enable | Click-to-edit text |
| `createMultiSelect` | MultiSelect | `ISUMultiSelect` (`.element`) | Checkbox multi-select; enhances a `<select multiple>` or host element |
| `createFilterSelect` | MultiSelect | `ISUFilterSelect` | Compact multi-select for filter bars |
| `ISUMultiSelect`, `ISUFilterSelect` | MultiSelect | class | Classes behind the two factories above |
| `createDualListbox` | DualListbox | `<div>` · getValue, setValue, setSourceFilter, setSourceItems, getSearch, setSearch, clearSearch, focusSearch | Search and transfer enabled items between two lists. Transfer all respects search. |
| `createFilterToolbar` | FilterToolbar | `<div>` · getValues, setValues, clear | Custom fields, advanced filters and chips. The application owns queries and persistence. |
| `createRequirementCheck` | RequirementCheck | `<div>` | One met/unmet rule line (e.g. password rules) |

### Feedback

| Export | Module | Returns / instance | Use for |
|---|---|---|---|
| `createAlert` | Feedback | `<div>` | Inline message; `variant` `success` / `error` / `warning` / `info` |
| `createBanner` | Feedback | `<div>` | Page-wide announcement bar, optional action and dismiss |
| `toast` | Feedback | `success`, `error`, `warning`, `info` return a dismiss function, `clear()` clears visible and queued items | Pass (message, { title, duration }). Set position, maxVisible, duration and deduplicate via `configure({ toast })` |
| `createToast` | Feedback | `<div>` | Transient notification item; not positioned: append to your own fixed-position stack |
| `createBadge` | Feedback | `<span>` | Small status label |
| `createSpinner` | Feedback | `<div>` | Indeterminate loading indicator |
| `createProgressBar` | Feedback | `<div>` | Determinate progress (`role="progressbar"`) |
| `createLoadingOverlay` | Feedback | `<div>` | Covering loading layer with text |
| `createSkeleton` | Skeleton | `<span>` / `<div>` | Loading placeholder shapes |
| `createEmptyState` | EmptyState | `<div>` | "Nothing here yet" with actions |

### Overlays

| Export | Module | Returns / instance | Use for |
|---|---|---|---|
| `createModal` | Modal | `<div>` | Dialog; open with `openModal(el)`, close with `closeModal(el)` |
| `openModal`, `closeModal` | Modal | — | Open and trap focus. Reopen the same element after closing completes. Calls to open while open or closing are ignored. |
| `confirmModal` | Modal | `Promise<boolean>` | Yes/no confirmation |
| `createDrawer` | Drawer | `<div>` | Side panel with optional formActions and Element factory content. `openDrawer(el)` / `closeDrawer(el)` |
| `openDrawer`, `closeDrawer` | Drawer | — | Open / close a drawer |
| `attachTooltip`, `removeTooltip` | Tooltip | the element | Add / remove a tooltip on an existing element |
| `createTooltipWrapper` | Tooltip | `<span>` | Wrap an element with a tooltip |
| `createNotificationMenu` | NotificationMenu | `<div>` · open, close, toggle, isOpen, setItems, setLoading, getUnreadCount, markAllRead | Notification popover with read actions and optional item and view-all callbacks. |

### Navigation and layout

| Export | Module | Returns / instance | Use for |
|---|---|---|---|
| `createTabs` | Tabs | `<div>` · getValue, setValue | Accessible tabs (`line` / `pills`) |
| `createAccordion` | Accordion | `<div>` · getValue, setValue | Expandable sections |
| `createBreadcrumb` | Navigation | `<nav>` | Breadcrumb trail; last item is the current page |
| `createPagination` | Navigation | `<nav>` · getPage, setPage, setTotal | Page links (`getHref`) or buttons (`onPageChange`) |
| `createNavBar` | Navigation | `<nav>` | Top bar with brand, links, mobile toggle |
| `createSidebar` | Sidebar | `<aside>` | Vertical app navigation |
| `createSidebarShell` | Sidebar | `<div>` · isSidebarCollapsed, setSidebarCollapsed | Responsive app layout: sidebar + content |
| `createFooter` | Footer | `<footer>` | University footer |
| `createStepIndicator` | StepIndicator | `<div>` | Multi-step form progress |
| `createSplitter` | Splitter | `<div>` · getRatio, setRatio, getPanels, destroy | Two resizable panels |
| `createCard` | Card | `<div>` | Card with title, content, footer |
| `createGrid` | Card | `<div>` | Responsive grid |
| `createContainer` | Card | `<div>` | Centered page-width container |
| `createFlex` | Card | `<div>` | Flex row with `justify` / `align` |

### Data display

| Export | Module | Returns / instance | Use for |
|---|---|---|---|
| `createTable` | Table | `<table>` | Static table with density, striped, bordered, align, loading and emptyText |
| `createDataTable` | Table | `<div>` · getSelectedRows, setSort, setPage, setSearch, … | Sorting, search, paging, filtered selection, resizable columns, setColumnVisibility, getVisibleColumns and setLoading |
| `createDescriptionList` | DescriptionList | `<dl>` | Label/value pairs (detail pages) |
| `createTreeTable` | TreeTable | `<div>` · expandAll, collapseAll, toggle, getExpanded | Hierarchical table. Supply columns and rows with unique IDs and children. |
| `createEditableTable` | EditableTable | `<div>` · addRow, removeRow, getRows, setRows, getChanges, validate, save, saveAsync, cancel, destroy | Native cell editors with validation and a local draft. Omit editor for computed or read-only cells. |
| `createTree` | Tree | `<ul>` · expand, collapse, select, … | Hierarchical tree with optional checkboxes and cascade. setSearch, expandAll, collapseAll and getSelectedIds |
| `createTimeline` | Timeline | `<div>` | Process / status history |
| `createStat` | Stat | `<div>` | Key figure with trend |
| `createStatCard` | Stat | `<div>` | `createStat` inside a card |
| `createStatGroup` | Stat | `<div>` | Row of stats |
| `createScoreDisplay` | ScoreDisplay | `<div>` | Large "85 / 100" score |
| `createAvatar` | Avatar | `<span>` | User image or initials, status dot |
| `createAvatarGroup` | Avatar | `<div>` | Overlapping avatars with "+N" |
| `createImageSlider` | ImageSlider | `<div>` · next, prev, goTo, play, pause, getIndex | Image carousel |
| `createKbd` | Kbd | `<kbd>` / `<span>` | Keyboard shortcut keys |
| `createLogo` | Logo | `<img>` | University logo (see `assetsPath` in [index.md](index.md)) |
| `createLogoLink` | Logo | `<a>` | Logo linking home |
| `createLogoWithText` | Logo | `<div>` | Logo with a text label |

### Typography

| Export | Module | Returns | Use for |
|---|---|---|---|
| `createHeading` | Typography | `<h1>`–`<h6>` | Heading with `isu-heading-*` style |
| `createParagraph` | Typography | `<p>` | Body text (`body`, `body-sm`, `body-lg`, `lead`) |
| `createLink` | Typography | `<a>` | Styled link |
| `createQuote` | Typography | `<div>` | Block quote with author |
| `createCaption` | Typography | `<p>` | Caption text |
| `createTextBlock` | Typography | `<div>` | Trusted rich-text HTML |

### Setup

| Export | Use for |
|---|---|
| `configure` | `{ locale: 'tr' \| 'en', labels, assetsPath }` — built-in texts and logo path |
| `getConfig` | Current configuration |
| `getMessages` | All built-in texts of a locale (keys for `labels`) |
| `setTheme` | `setTheme('light' \| 'dark' \| 'system')`: switch the whole app, remembered (localStorage `isu-theme`); see [theming.md](theming.md) |
| `toggleTheme` | Light ↔ dark; returns the theme now applied |
| `getTheme` | Theme applied now: `'light'` \| `'dark'` |
| `getThemePreference` | The choice: `'light'` \| `'dark'` \| `'system'` |
| `onThemeChange` | `onThemeChange(({ theme, preference }) => …)` → unsubscribe function |
| `getThemeScript` | Inline `<head>` script source that applies the saved theme before first paint (same as `dist/isu-theme.js`) |
| `init` | `init(root)` / `ISU.init(root)`: upgrade `data-isu-*` markup inside `root` (call after HTMX or partial page updates) |
| `version` | Package version |

#### When to call configure

`configure()` affects components created after the call, so call it before the
library upgrades the `data-isu-*` markup (on `DOMContentLoaded`, before the
app's own listeners):

- **Bundler / module:** at the top level of the entry file, right after the
  imports. With a lazy `await import('isu-design-system')`, right after the `await`.
- **`isu.js` with `defer`:** at the top level of a later `defer` script or an
  inline `<script type="module">`. A plain inline script runs too early: `ISU`
  does not exist yet.
- **`isu.js` without `defer`:** in any script after it, inline ones included.
- **`isu.js` injected after page load:** in the script's `onload` handler.

Not supported: a `DOMContentLoaded` listener, after another `await`, or an
`async` script. The markup may already be upgraded, and existing components do
not change. To use the upgraded components at once in the same script, call
`init()` after `configure()`.

For bulk actions, compose DataTable selection with Select and Button as in
`DataTable.stories.js` (BulkActions). For activity history, combine Timeline, Card
and Chip as in `Timeline.stories.js` (ActivityFeed). Keep assignment rules,
mention suggestions and guided tour targets in the application.

## Sizing grouped controls

```js
const toolbar = ISU.createFilterToolbar({ filters });
const editor = ISU.createEditableTable({ columns, rows });
const picker = ISU.createDualListbox({ items });

for (const root of [toolbar, editor, picker]) {
  root.classList.add('isu-control-md', 'lg:pointer-fine:isu-control-xs');
}
```

Use one base class (XS through XL) on each root. It sets the size of the built-in fields
and buttons, including new rows, the clear action and direct ISU toolbar action buttons.
Remove the size classes to restore the original defaults. These three factories have
no size option. Leave nested custom widgets, chips, checkboxes and row density independent.
See [Tailwind v4 control sizes](theming.md#tailwind-v4-control-sizes) for responsive variants.

### TypeScript

For individual controls, reuse the size type from the public button options.

```ts
import { createButton, createPagination } from 'isu-design-system';
import type { ButtonOptions } from 'isu-design-system/src/components/Button.js';

const size: ButtonOptions['size'] = 'sm';
const save = createButton({ label: 'Save', size });
const pager = createPagination({ total: 12, size });
```

## Pagination sizes

```js
const pager = ISU.createPagination({ current: 2, total: 12, size: 'xs' });
const table = ISU.createDataTable({ columns, rows, pageSize: 10, pageSizeOptions: [10, 25] });
table.classList.add('isu-control-md', 'lg:pointer-fine:isu-control-xs');
```

Pagination accepts `xs`, `sm` (default), `md`, `lg` and `xl`. DataTable keeps its original
footer unless a base control class is present. This controls the pager and page-size
select independently of row density. The example uses the same responsive rule as the grouped controls above.

## Template integration

### Migrating from 3.5.0

The workarounds below have replacements in 3.6.0. Use 3.7.0 or later for
`getSearch`, `setSearch`, `setSourceItems`, silent filter updates, state-aware
folder icons, responsive composite sizing and the public Tailwind CSS export.

| Template script | Code to retire | Keep in the application |
| --- | --- | --- |
| `team-picker.js` | Rebuilding the picker, replaying searches and checkbox clicks | Department membership and assignment notices |
| `toolbar.js` | Editing chip text and accessible names, intercepting the panel toggle | Date rules, querying, saved filters and table preferences |
| `app.js` | Appending an anchor to the generated panel | Notification data and destination URL |
| `editable-table.js` | Reapplying `limitNames()` and configuring global save labels | The 80-character policy, totals and persistence |
| `tree-table.js` | Custom label click handler calling `toggle` | The corporate SVG and budget formatting |
| `data-table.js` | Looking up a generated row on right-click | Per-row menu items and trigger references |
| `announcement.js` | Removing invalid files after selection | Empty-file and duplicate-name policies |

Remove the old label click handler when enabling `toggleOnLabel` to avoid a
double toggle. FileUpload now retains batch errors after `removeFile()` even
without a validator. Use `clear()` only when resetting both files and errors.

### Public API examples

**DualListbox** accepts the complete member list. Keep department membership in
the application. Changing the source predicate preserves both queries, assigned
members and pending checks on both sides. Use either `'source'` or `'target'` for search
methods. See the TeamAssignment story for a transfer callback.

```js
picker.setSourceFilter(item => departmentIds.has(item.id))
picker.clearSearch('source') // after a transfer
picker.setSourceFilter(null) // on department reset
picker.focusSearch('target')
```

Use `setSourceItems` when the candidate dataset changes. Use stable unique IDs.
Existing assignments retain their labels and order, including members outside
the new dataset. Returning a member only makes them available if their ID is
in the current dataset. Replacing candidates drops pending checks for removed
or disabled IDs. Searches and filters only hide nonmatching rows, so pending checks
return when visible again. Transfers affect visible enabled rows only.
Search and candidate updates never call `onChange`.

```js
const query = picker.getSearch('source')
picker.setSourceItems([{ id: 1, label: 'Ada' }, { id: 2, label: 'Can' }])
picker.setSearch('target', query)
```

**FilterToolbar** uses the field formatter for the tag and its remove button.
Queries retain ISO dates. Returning false from `beforeClose(values)` keeps the
advanced panel open. Removing a tag and clearing all filters bypass the guard.

```js
const end = createInput({ type: 'date' })
const date = new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC' })
const formatValue = value => date.format(new Date(value))
const toolbar = createFilterToolbar({
  filters: [
    { key: 'from', label: 'Başlangıç', type: 'date', advanced: true, formatValue },
    { key: 'to', label: 'Bitiş', control: end, advanced: true, formatValue },
  ],
  beforeClose({ from, to }) {
    end.setCustomValidity(to && to < from ? 'Bitiş başlangıçtan önce olamaz.' : '')
    return end.reportValidity()
  },
  onChange() { end.setCustomValidity('') },
})
```

Programmatic filter changes notify by default, including repeated values.
When restoring application state, suppress callbacks with the optional second
argument. Controls and chips still update. User edits continue to notify.

```js
toolbar.setValues({ from: '2027-01-01' }, { notify: false })
toolbar.clear({ notify: false })
```

**NotificationMenu** renders a native link for
`createNotificationMenu({ viewAllHref: './notifications.html' })`. Relative
links resolve against the document base. Only HTTP(S) destinations are allowed.
With a link, `onViewAll` observes plain activation without canceling navigation.
Modified clicks retain native behavior. With no usable destination, supplying
`onViewAll` renders the original button.

For sortable, paged editing use [EditableTable cell mode](../EditableTable.md).
Use decimal strings for prices, stable row keys and saveAsync for Promise handlers.
Check setRows for conflicts and call destroy on unmount. Keep business logic in
the application. Never insert source text as markup.

**EditableTable** checks text length again on save, including programmatically
supplied rows. Each table can announce its own successful save count.

```js
const table = createEditableTable({
  columns: [{ key: 'name', label: 'Ad', editor: 'text', maxLength: 80 }],
  savedMessage: count => count + ' satır kaydedildi',
})
```

**TreeTable** calls the icon renderer on initial render and when that branch
changes state. Return a fresh decorative SVG each time. Existing renderers
can ignore the second argument.

```js
const tree = createTreeTable({
  columns, rows, showFolderIcons: true, toggleOnLabel: true,
  folderIcon: (row, { expanded }) => expanded ? openFolderSvg(row) : closedFolderSvg(row),
})
```

The icon and label share the disclosure button's keyboard action. Keep links
and buttons in custom labels independent.

**DataTable** sends the row, string ID and original event on right-click,
Shift+F10 or the context menu key. Keep references when rendering the action
column. Focus the trigger before opening so Escape restores focus. See the
RowContextMenu story.

```js
const actions = new Map()
const grid = createDataTable({
  rows,
  columns: [
    { key: 'name', label: 'Ad' },
    { key: 'actions', label: 'İşlemler', render(row) {
      const trigger = createButton({ label: 'İşlemler', ariaLabel: row.name + ' — İşlemler' })
      const menu = createMenu({ trigger, items: actionsFor(row) })
      actions.set(String(row.id), { trigger, menu })
      return menu
    } },
  ],
  onRowContextMenu(row, id, event) {
    const action = actions.get(id)
    if (!action) return
    event.preventDefault()
    action.trigger.focus()
    action.menu.open()
  },
})
```

**FileUpload** runs synchronous application validation after type and size
checks and before the count limit. In multiple mode, accepted files include
earlier valid choices in the same batch. Removing a file preserves batch
errors until the next selection or reset.

```js
const attachments = createFileUpload({
  multiple: true, maxFiles: 5,
  validateFile(file, accepted) {
    if (!file.size) return 'Boş dosya'
    if (accepted.some(item => item.name === file.name)) return 'Aynı adlı dosya var'
  },
})
```

## Declarative API (`data-isu-*`)

Server-rendered markup gets its behavior from attributes instead of factory
calls: modals, drawers, menus, popovers, notification menus, tabs, accordions,
date picker, date range picker, combobox, multi-select, tree-table,
editable-table, dual-listbox, filter-toolbar, chips, theme switches, dismiss,
navbar toggle and sidebar groups. Markup and the full attribute list:
[classes.md](classes.md).

## Classes first

Most UI needs no factory: write the markup from [classes.md](classes.md).
Use a factory when the UI is created from JS anyway, or for components that
exist only in JS (`createDataTable`, `createToast`, `confirmModal`, …).

## Combobox

```js
import { createCombobox } from 'isu-design-system';

const department = createCombobox({
  name: 'department', ariaLabel: 'Bölüm', required: true,
  options: [{ value: 'cs', label: 'Bilgisayar Mühendisliği' }, { value: 'med', label: 'Tıp' }],
});
const staff = createCombobox({
  name: 'staff', ariaLabel: 'Personel',
  async loadOptions(query, signal) {
    const response = await fetch('/staff?q=' + encodeURIComponent(query), { signal });
    if (!response.ok) throw new Error('Staff search failed');
    return response.json(); // Array of { value: string, label: string }
  },
});
form.append(department, staff);
```

Use unique non-empty string values. For a preselected remote item, include
it in `options` and set `value`. Remote queries are debounced by 250 ms
(override with `debounce`). Superseded requests are aborted. The search
text is never submitted. Read `.select.value` or pass `onChange(value)`.

## Date range picker

```js
const picker = ISU.createDateRangePicker({
  startName: 'starts_on', endName: 'ends_on', locale: 'tr',
  value: { start: '2026-12-01', end: '2026-12-15' },
  onChange: range => console.log(range?.start, range?.end),
});
form.append(picker);
```

Select two dates in either order. Escape discards the unfinished selection.
Both endpoints are inclusive. Typed and programmatic ranges must be ordered.
Use an en dash between dates when typing. The form submits local ISO dates.
`getValue()` returns two local Dates or null. `setValue(null)` clears the range.
`setValue({ start, end })` returns false for invalid dates, reversed ranges or
ranges crossing a blocked day. The same limits apply to shortcuts. Last 7
and 30 days include today. This month means the entire calendar month.
Use `showPresets: false` to hide those shortcuts. DatePicker options for
format, min, max, disableDates, showToday, showClear and required apply.
Call `destroy()` before unmounting.
