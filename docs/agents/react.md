# React

Most React UI needs no React component from this package: use the `isu-*`
classes with `className` and the `data-isu-*` behavior from
[classes.md](classes.md) (call `init(ref.current)` once after render; see
"Behavior in React and HTMX" there). The components below are optional
helpers for forms.

```tsx
import 'isu-design-system/dist/isu.css'; // once, at the app root
import { Button, Alert, FormField, TextInput } from 'isu-design-system/react';
```

`react` and `react-dom` (≥ 18) are peer dependencies. Full prop types:
`node_modules/isu-design-system/dist/react/components/*.d.ts`.

React components do **not** accept `className`: they render the library's
own `isu-*` classes. Wrap them in your own element for layout.

## Components

| Component | Key props |
|---|---|
| `Button` | `variant` `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'success' \| 'warning' \| 'error'`, `size` `'sm' \| 'md' \| 'lg' \| 'xl'`, `loading`, `iconLeft`, `iconRight`, native button attributes. Always `type="button"`: submit forms from `onClick` or use a native `<button type="submit" className="isu-button isu-button-primary">`. Forwards its ref. |
| `Card` | `title`, `footer`, `children`, `variant` `'default' \| 'hover-lift' \| 'stat-card'`, `hover` |
| `Alert` | `variant` `'success' \| 'error' \| 'warning' \| 'info'`, `title`, `description`, `dismissible`, `onDismiss`. (`type` is deprecated.) |
| `EmptyState` | `icon` (node, or `false` for none), `title`, `description`, `actions`, `size` `'sm' \| 'md'` |
| `LoadingState` | `text` |
| `FormField` | `id`, `label`, `description` + `descriptionId`, `error` + `errorId`, `required`, `children` (the control). Wire the control's `aria-describedby` to the ids. |
| `Label` | `required` + native label attributes |
| `ValidationMessage` | `id`, `message` |
| `SectionDescription` | `id`, `children` |
| `TextInput` | `value` / `defaultValue` (string), `onChange(value, event)`, `error`, native input attributes. Forwards its ref. |
| `TextArea` | Same as `TextInput` for `<textarea>`. |
| `Select` | `options: { value, label }[]`, `value` / `defaultValue`, `placeholderLabel`, `onChange(value, event)`, `error` |
| `MultiSelect` | `options`, `value` / `defaultValue` (`string[]`), `onChange(values, event)`, `error`. Native `<select multiple>`. |
| `Rating` | `value`, `max`, `precision` `1 \| 0.5`, `size`, `readOnly`, `disabled`, `showValue`, `ariaLabel`, `onChange(value)` |
| `DatePicker` | **Deprecated** (removed in 3.0): a native date input, not the ISU calendar. Use `<input data-isu-date-picker>` from [classes.md](classes.md#date-picker--behavior-data-isu-date-picker). |

Note: `onChange` of the form controls receives the **value first**, then the
event: `onChange={(value) => setName(value)}`.

```tsx
function ProfileForm() {
  const [name, setName] = useState('');
  const error = name.trim() ? undefined : 'Name is required';
  return (
    <FormField id="fullName" label="Full name" required error={error} errorId="fullName-error">
      <TextInput
        id="fullName"
        value={name}
        onChange={setName}
        required
        error={Boolean(error)}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? 'fullName-error' : undefined}
      />
    </FormField>
  );
}
```

## Components without a React version

Do not write React copies of library components. For Modal, Drawer, Tabs,
Accordion, Menu, Tooltip, date picker and multi-select, write the markup
from [classes.md](classes.md) with `className` and call `init`. For UI that
only exists as a JS factory (e.g. `createDataTable`), mount the factory in
an effect. Factories are typed, so the options are checked:

```tsx
import { useEffect, useRef } from 'react';
import { createDataTable } from 'isu-design-system';

type Student = { id: number; name: string };

export function StudentTable({ rows }: { rows: Student[] }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const table = createDataTable<Student>({
      columns: [{ key: 'name', label: 'Name', sortable: true }],
      rows,
      searchable: true,
      pageSize: 20,
    });
    host.current?.replaceChildren(table);
    return () => table.remove(); // also call `destroy()` where the instance has one
  }, [rows]);

  return <div ref={host} />;
}
```

- The effect recreates the element when its dependencies change. Keep
  callbacks in a ref (`onSelectRef.current = onSelect`) when they should not
  trigger a rebuild.
- Prefer the instance methods (`setPage`, `setValue`, `setSort`, …) over
  rebuilding when only state changes.
- Overlays: `confirmModal({ title, message })` returns `Promise<boolean>` and
  works from any event handler. `createModal` / `createDrawer` return an
  element; open it with `openModal(el)` / `openDrawer(el)` (they append it to
  `document.body` when needed) and close it with `closeModal` / `closeDrawer`.
- Do not mix: never let React render children inside an element a factory
  owns.

## JSON Forms

Optional peers: `@jsonforms/core`, `@jsonforms/react`. Import from its own
entry; `isu-design-system/react` does not include it.

```tsx
import { JsonForms } from '@jsonforms/react';
import { isuRenderers, isuCells } from 'isu-design-system/jsonforms';

<JsonForms schema={schema} uischema={uischema} data={data}
  renderers={isuRenderers} cells={isuCells}
  onChange={({ data }) => setData(data)} />
```

Supported: string (`TextInput`), multiline (`options.multi`), enum
(`Select`), multi-enum, number/integer, rating (`options.format: 'rating'`),
date (`options.format: 'date'`).
