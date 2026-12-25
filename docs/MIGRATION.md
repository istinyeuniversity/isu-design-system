# Migrate an app to isu-design-system 3.3.0

This file is written for coding agents. It is self-contained: follow it from
top to bottom in the consuming app's repository. It covers every published
2.x and 3.x version before it as the starting point.

- Target version: `3.3.0`
- Every `isu-*` class name that existed in 2.x still exists in 3.3.0.
- `data-isu-*` attributes and JS factory options from 2.x keep working.
- What can break: React / JSON Forms imports, plain Tailwind classes that the
  app got from `isu.css` by accident, code that depends on the inner markup
  of a few components, and scripts that use upgraded `data-isu-*` components
  while the page is still loading.

## Rules for the agent

1. Do the steps in order. Do not skip step 2: its breakages are silent (no
   build error, no console message).
2. Change only what this guide or a failing check requires. Do not restyle or
   refactor working UI, and do not adopt new features unless asked.
3. Never edit files inside `node_modules/isu-design-system` or a vendored
   `isu.css` / `isu.js`.
4. Run commands where the project runs them (for example inside its dev
   container).
5. If a step needs a product decision, stop and ask. Those points are marked
   **ASK**.
6. Finish with the report in step 8.

## Step 1: Find the current version and integration type

```bash
grep -n "isu-design-system" package.json
npm ls isu-design-system
git grep -nE "isu-design-system|isu(\.esm)?\.(js|css)" -- . ':!*lock*'
```

For a copied (vendored) `isu.js`, the first line contains the version:
`/*! isu-design-system v2.8.0 | MIT */`. `isu.css` has no version stamp. A
CDN link has it in the URL.

| What you find | Integration type |
|---|---|
| Dependency in `package.json` | **npm** |
| `isu.css` / `isu.js` committed in the app (`static/`, `wwwroot/lib/`, …) | **vendored** |
| `<link>` / `<script>` to jsdelivr or unpkg | **CDN** |

Also record whether the app runs Tailwind itself (a `tailwindcss` dependency,
`tailwind.config.*`, or `@import "tailwindcss"` in its own CSS). Step 2.2
depends on it.

Which parts apply:

| Starting version | Apply |
|---|---|
| 2.0.0 – 2.4.0 | all steps, including 2.4 |
| 2.4.1 – 2.5.0 | all steps except 2.1 and 2.4 |
| 2.6.0 – 2.8.0 | all steps except 2.4 |
| 3.0.0 | only 2.5 and 2.8 (fixes: 4.5, 4.8), then steps 3, 5, 6, 7 and 8 |
| 3.1.0 | only 2.8 (fix: 4.8), then steps 3, 5, 6, 7 and 8 |

## Step 2: Find what will break (before upgrading)

Run every search that applies and keep the results; step 4 fixes them. Exclude
vendored copies of the library and build output from the results.

### 2.1 React and JSON Forms imports (removed in 3.0)

```bash
git grep -nE "isu-design-system/(react|jsonforms|dist/react)"
```

Any match fails the build in 3.x. Fix: [4.1](#41-react-components) and
[4.2](#42-json-forms).

### 2.2 Tailwind classes that came from `isu.css`

**Skip this if the app runs Tailwind itself** and Tailwind scans its templates.

`isu.css` 2.x also contained some plain Tailwind classes that the library used
internally. They were never a public API, and 54 of them are gone in 3.x. An
app that used them without its own Tailwind loses that styling silently.
`sr-only` matters most: text meant only for screen readers becomes visible.

```bash
git grep -nE "(^|[^[:alnum:]_:/.-])(border-b|border-b-2|border-neutral/20|border-primary|border-t|cursor-pointer|flex-1|font-bold|font-medium|font-semibold|gap-8|h-5|h-6|h-8|h-12|h-16|h-20|hover:opacity-100|items-start|items-stretch|justify-around|justify-between|justify-center|justify-end|justify-start|mb-2|mb-3|mb-5|mb-6|ml-4|opacity-60|pt-4|px-2\.5|px-3|px-4|py-0\.5|py-1|py-1\.5|py-2|space-x-3|sr-only|text-base|text-blue-400|text-current|text-gray-400|text-gray-900|text-green-400|text-primary|text-red-400|text-sm|text-yellow-400|w-5|w-6|w-auto)([^[:alnum:]_/.-]|$)" -- '*.html' '*.cshtml' '*.razor' '*.jinja*' '*.j2' '*.vue' '*.svelte' '*.js' '*.ts' '*.jsx' '*.tsx' '*.py' '*.php'
git grep -nE "var\(--color-(gray-(400|600|900)|red-600)\)"
```

A match is a problem only if it is a class name and no other stylesheet in the
app (Bootstrap, the app's own CSS) defines that class. Fix:
[4.3](#43-missing-tailwind-classes).

### 2.3 Code that depends on component internals

```bash
git grep -nE "createNavBar|createPagination|createAlert|createToast|createIconButton|createFooter|components/Navigation"
git grep -nE "isu-pagination|isu-alert-icon|hover-lift|stat-card"
```

Compare the matches (including tests and snapshots) with
[4.4](#44-changed-factory-output-and-options).

### 2.4 Only when starting from 2.4.0 or older

**The main import changed in 2.4.0.** Before that, `isu-design-system`
resolved to the CSS file. Now it is JavaScript:

```bash
git grep -nE "(import|require\(|@import)[^;]*['\"]isu-design-system['\"]"
```

Replace a stylesheet import with `isu-design-system/dist/isu.css`.

**Some class names without the prefix are gone** (dropped in 2.4.1):

```bash
git grep -nwE "file-upload-area|requirement-text|score-display|score-label|score-value|step-indicator|timeline-content|timeline-date|timeline-note|timeline-person|timeline-title"
```

Add the `isu-` prefix: `timeline-title` → `isu-timeline-title`. All of these
exist with the prefix. When you change one, use the prefixed name for the other
library classes in the same component too.

### 2.5 App overrides of library colors

```bash
git grep -nE "\-\-(isu-primary|isu-primary-dark|success|warning|error|info)[[:space:]]*:"
```

Any match that *sets* the variable (not `var(--…)`) needs
[4.5](#45-overridden-colors).

### 2.6 The app's own theme switch

```bash
git grep -nE "data-theme|isu-theme|dataset\.theme"
```

See [4.6](#46-theme-switch).

### 2.7 Tailwind preset

```bash
git grep -n "isu-design-system/tailwind-preset"
```

See [4.7](#47-tailwind-preset).

### 2.8 Scripts that run while the page loads

Since 3.1.1, `data-isu-*` markup is upgraded later when `isu.js` is loaded with
`defer` or as a module (see [4.8](#48-when-components-are-ready)). **Skip this
if every page loads `isu.js` with a plain `<script>`** (no `defer`, no module).

```bash
git grep -nE "ISU\.|isu(\.esm)?\.js|(from|import|import\()[[:space:]]*['\"]isu-design-system['\"]"
git grep -nE "(querySelector(All)?|getElementsByClassName|closest|\\$)\(['\"][^'\"]*isu-"
```

In the matches, look for code that runs at the top level of a script (not in an
event handler or a `DOMContentLoaded` listener) and either uses a component
built from `data-isu-*` markup or calls `configure()`.

## Step 3: Upgrade

Work on a branch. If 2.1 found imports that you will replace by copying the old
sources (4.2), **copy them before this step**.

**npm**

```bash
npm install isu-design-system@3.3.0
```

Use the project's own package manager and commit the lock file. If the image
installs dependencies at build time, rebuild it. React and `@jsonforms/*` are no
longer peer dependencies; keep them if the app itself uses them.

**Vendored:** replace *all* copied files from the same version. Do not mix
versions of `isu.css` and `isu.js`.

```bash
curl -fsSL https://cdn.jsdelivr.net/npm/isu-design-system@3.3.0/dist/isu.css -o <app-path>/isu.css
curl -fsSL https://cdn.jsdelivr.net/npm/isu-design-system@3.3.0/dist/isu.js -o <app-path>/isu.js
```

If the app adds a manual cache-busting query (`isu.css?v=…`), update it.

**CDN:** change the version in every URL to `@3.3.0`. Update or remove
`integrity` hashes, which no longer match.

## Step 4: Fix what step 2 found

### 4.1 React components

3.x has no React components. Use the same `isu-*` classes in JSX. The old
components accepted no `className`, and most form components called
`onChange(value, event)`; native elements call `onChange(event)`. Missing this
puts event objects into state.

| Removed component | Replacement |
|---|---|
| `Button` | `<button type="button" className="isu-button isu-button-primary isu-button-md">`. `loading` → add `isu-button-loading`, `disabled`, `aria-busy="true"` |
| `TextInput` | `<input className="isu-input">` |
| `TextArea` | `<textarea className="isu-textarea" rows={3}>` |
| `Select` | `<select className="isu-select">` with `<option>` children; `placeholderLabel` → first `<option value="">` |
| `MultiSelect` | `<select multiple className="isu-select">`; read `Array.from(e.target.selectedOptions, (o) => o.value)` |
| `DatePicker` | `<div className="isu-date-picker"><input type="date" className="isu-date-picker-input" /></div>` |
| `error` prop (form components) | `aria-invalid="true"` on the control |
| `FormField` | `<div className="isu-form-group">` with `<label className="isu-form-label" htmlFor>`, the control, `<p className="isu-form-help">`, `<p className="isu-form-error">` |
| `Label` | `<label className="isu-form-label">` |
| `ValidationMessage` | `<p className="isu-form-error">` |
| `SectionDescription` | `<p className="isu-body-sm">` |
| `Card` | `<div className="isu-card">` with `<h3 className="isu-heading-4 isu-card-title">`, `<div className="isu-body">`, `<div className="isu-card-footer">`. `hover` → `isu-card-hover` *instead of* `isu-card`; `hover-lift` → add `isu-card-hover-lift`; `stat-card` → add `isu-card-stat` |
| `Alert` | markup below |
| `EmptyState` | `<div className="isu-empty-state">` with `isu-empty-state-icon`, `-title`, `-description`, `-actions`; `size="sm"` → add `isu-empty-state-sm` |
| `LoadingState` | `<div className="isu-loading-overlay" role="status"><div className="isu-flex isu-loading-overlay-content"><div className="isu-spinner isu-spinner-lg" aria-hidden="true" /><span className="isu-loading-text">…</span></div></div>` |
| `Rating` | `createRating` in a wrapper, below |

```jsx
<div className="isu-alert isu-alert-warning" role="alert">
  <div className="isu-alert-body">
    <div className="isu-alert-content">
      <h4 className="isu-alert-title">Dikkat</h4>
      <p className="isu-alert-description">Bilgilerinizi kontrol edin.</p>
    </div>
    <button type="button" className="isu-alert-dismiss" aria-label="Kapat" onClick={onDismiss}>×</button>
  </div>
</div>
```

Use `role="alert"` for error and warning, `role="status"` for the rest.

If a component is used in many places, create one small local component with the
old props instead of editing every call site.

**Interactive components in React.** Some `data-isu-*` attributes (tabs,
accordion, switch, date picker, copy link) replace or move DOM nodes, which
conflicts with React. Mount the factory in an empty element that React does not
fill:

```jsx
import { useEffect, useRef } from 'react';
import { createRating } from 'isu-design-system';

export function Rating({ value = 0, max = 5, ariaLabel, readOnly = false, disabled = false, onChange }) {
  const host = useRef(null);
  const rating = useRef(null);
  const syncing = useRef(false); // setValue() also calls onChange
  const latest = useRef(onChange);
  useEffect(() => { latest.current = onChange; });

  useEffect(() => {
    const el = createRating({
      value, max, ariaLabel, disabled,
      readonly: readOnly, // the factory option is lower case
      onChange: (next) => { if (!syncing.current) latest.current?.(next); },
    });
    rating.current = el;
    host.current.replaceChildren(el);
    return () => el.remove();
  }, [max, ariaLabel, readOnly, disabled]);

  useEffect(() => {
    syncing.current = true;
    rating.current.setValue(value);
    syncing.current = false;
  }, [value]);

  return <div ref={host} />;
}
```

If a factory instance has `destroy()`, call it in the cleanup function.

### 4.2 JSON Forms

There is no replacement for `isuRenderers` and `isuCells` in 3.x. **ASK** which
option to use:

- **A. Keep the renderers in the app (least change).** Before upgrading, while
  2.6.0 – 2.8.0 is still installed, copy the sources:

  ```bash
  mkdir -p src/isu-react
  cp -R node_modules/isu-design-system/src/react/. src/isu-react/
  find src/isu-react \( -name "*.stories.tsx" -o -name "*.test.tsx" \) -delete
  ```

  Import from `src/isu-react/jsonforms` instead of
  `isu-design-system/jsonforms`. The sources are TypeScript with `.js` import
  extensions; if the bundler cannot resolve those, remove the extensions. The
  app now owns this code. Run the 2.2 search on the copied files too. This
  also works for the components in 4.1.
- **B. Write new renderers** with `isu-*` classes for the controls the app uses.
- **C. Stop using JSON Forms** for these forms.

### 4.3 Missing Tailwind classes

Preferred: use the library class.

| Old class | Use |
|---|---|
| `sr-only` | `isu-sr-only` |
| `isu-flex` + `justify-between` / `-start` / `-center` / `-end` / `-around` | `isu-flex isu-flex-justify-between` / … |
| `isu-flex` + `items-start` / `items-stretch` | `isu-flex isu-flex-align-start` / `-stretch` |
| `text-sm` for body text | `isu-body-sm` (also sets a theme color) |
| `text-gray-900` | `color: var(--text-primary)` |
| `text-gray-400` | `color: var(--text-muted)` |
| `text-primary` | `color: var(--isu-primary-text)` |
| `mb-3` on a card title | `isu-card-title` |
| `mt-4 pt-4 border-t border-neutral/20` on a card footer | `isu-card-footer` |
| badge sizes `text-sm px-3 py-1` / `text-base px-4 py-1.5` | `isu-badge-md` / `isu-badge-lg` |
| `var(--color-gray-400)`, `-600`, `-900` | `var(--text-muted)`, `var(--text-secondary)`, `var(--text-primary)` |
| `var(--color-red-600)` | `var(--error-solid)` |

If there are many matches, restore the exact old look instead: put **only the
classes the app uses** from this list into the app's own CSS, loaded after
`isu.css`.

```css
@layer utilities {
  .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border-width: 0; }
  .flex-1 { flex: 1; }
  .items-start { align-items: flex-start; }
  .items-stretch { align-items: stretch; }
  .justify-start { justify-content: flex-start; }
  .justify-end { justify-content: flex-end; }
  .justify-center { justify-content: center; }
  .justify-between { justify-content: space-between; }
  .justify-around { justify-content: space-around; }
  .gap-8 { gap: 2rem; }
  .space-x-3 > :not(:last-child) { margin-inline-end: 0.75rem; }
  .mb-2 { margin-bottom: 0.5rem; }
  .mb-3 { margin-bottom: 0.75rem; }
  .mb-5 { margin-bottom: 1.25rem; }
  .mb-6 { margin-bottom: 1.5rem; }
  .ml-4 { margin-left: 1rem; }
  .pt-4 { padding-top: 1rem; }
  .px-2\.5 { padding-inline: 0.625rem; }
  .px-3 { padding-inline: 0.75rem; }
  .px-4 { padding-inline: 1rem; }
  .py-0\.5 { padding-block: 0.125rem; }
  .py-1 { padding-block: 0.25rem; }
  .py-1\.5 { padding-block: 0.375rem; }
  .py-2 { padding-block: 0.5rem; }
  .h-5 { height: 1.25rem; }
  .h-6 { height: 1.5rem; }
  .h-8 { height: 2rem; }
  .h-12 { height: 3rem; }
  .h-16 { height: 4rem; }
  .h-20 { height: 5rem; }
  .w-5 { width: 1.25rem; }
  .w-6 { width: 1.5rem; }
  .w-auto { width: auto; }
  .text-sm { font-size: 0.875rem; line-height: calc(1.25 / 0.875); }
  .text-base { font-size: 1rem; line-height: 1.5; }
  .font-medium { font-weight: 500; }
  .font-semibold { font-weight: 600; }
  .font-bold { font-weight: 700; }
  .text-current { color: currentColor; }
  .text-primary { color: #007fff; }
  .text-gray-400 { color: oklch(70.7% 0.022 261.325); }
  .text-gray-900 { color: oklch(21% 0.034 264.665); }
  .text-green-400 { color: oklch(79.2% 0.209 151.711); }
  .text-red-400 { color: oklch(70.4% 0.191 22.216); }
  .text-yellow-400 { color: oklch(85.2% 0.199 91.936); }
  .text-blue-400 { color: oklch(70.7% 0.165 254.624); }
  .border-t { border-top: 1px solid; }
  .border-b { border-bottom: 1px solid; }
  .border-b-2 { border-bottom: 2px solid; }
  .border-primary { border-color: #007fff; }
  .border-neutral\/20 { border-color: #ededed33; }
  .opacity-60 { opacity: 0.6; }
  .hover\:opacity-100:hover { opacity: 1; }
  .cursor-pointer { cursor: pointer; }
}
```

Classes such as `mt-4`, `flex`, `grid`, `gap-4` and `p-6` still happen to be in
`isu.css` 3.3.0. They are not a public API either and can disappear in any
release. Do not add new uses; mention existing ones in the report.

### 4.4 Changed factory output and options

| Code | What changed | Action |
|---|---|---|
| `createNavBar({ brand })` | `brand` is inserted as text, not HTML (XSS fix) | If `brand` contains tags, pass plain text or write the navbar as markup. The link target is the new `brandHref` option |
| `createPagination()` | Pages are `<button>`, not `<a href="#">`; clicking used to do nothing but log | Use `onPageChange(page)`, or `getHref(page)` for real links. Update selectors such as `a.isu-pagination-link`. Remove workarounds that intercepted clicks |
| `createAlert` / `createToast` `type` | Deprecated, warns once | Rename to `variant`; same values |
| `createIconButton({ variant: 'danger' })` | Deprecated, warns once | `variant: 'error'` |
| `createTabs` from `src/components/Navigation.js` | Deprecated, warns once | Import `createTabs` from `isu-design-system`. Its options differ: `tabs: [{ value, label, content }]`, `defaultValue` |
| `createAlert` output | Row wrapper class is `isu-alert-body` (was `isu-alert-icon`); the alert has a `role` | Update selectors and snapshots. Your own markup with `isu-alert-icon` still works |
| `createCard` variants | Output has `isu-card-hover-lift` / `isu-card-stat` | Update selectors. `hover-lift` / `stat-card` in your own markup still work |
| `createFooter` default copyright | Current year instead of 2025 | None, unless a test checks the text |
| `maintenance.html` | Deprecated copy of `503.html` | Point the proxy or deploy script at `dist/503.html` |

TypeScript apps: 3.x ships types for the whole JS API, so wrong options that
passed silently before can now be compile errors. Fix the call using
`node_modules/isu-design-system/dist/types/components/<Name>.d.ts`; do not
silence it with `any`.

### 4.5 Overridden colors

Since 3.1.0, filled primary buttons (and other primary fills under white text)
use separate variables. An app that sets its own `--isu-primary` must set them
too, or its buttons turn ISU blue:

```css
:root {
  --isu-primary: #7a1f3d;             /* icons, borders, focus; --isu-primary-text derives from it */
  --isu-primary-solid: #7a1f3d;       /* fills under white text */
  --isu-primary-solid-hover: #5e1730;
}
[data-theme="dark"] {
  --isu-primary-solid: #a33a5c;
  --isu-primary-solid-hover: #8a2e4c;
}
```

These hex values are examples; use the app's own. White text on
`--isu-primary-solid` should reach 4.5:1 contrast. In the same way, an app that
overrides `--error` must also set `--error-solid` and `--error-solid-hover`
(filled error button and light theme form error text), and one that overrides
`--success`, `--warning` or `--info` the matching `--success-solid`,
`--warning-solid` (both with `-hover`) or `--info-solid` (filled buttons, toasts,
completed steps). An app that overrides
`--success`, `--warning`, `--error` or `--info` must also set the matching
`--success-text`, `--warning-text`, `--error-text` or `--info-text` in light
theme; in dark theme they derive from the plain color.

In the app's own CSS, change `background: var(--isu-primary)` under white text
to `var(--isu-primary-solid)`, and `color: var(--isu-primary)` on text to
`var(--isu-primary-text)`. Keep `--isu-primary` for icons and borders.

### 4.6 Theme switch

`isu.js` now applies a saved theme on load from localStorage key `isu-theme`
(`light`, `dark` or `system`). Without a saved value, the `data-theme` on
`<html>` stays in effect, so an app with its own switch keeps working.

- If the app already uses the key `isu-theme` with other values, they are read
  as `light`. Convert them or rename the app's key.
- Do not run two switches together. Either keep the app's own code and do not
  use `setTheme` / `data-isu-theme-*`, or replace it completely.
- Replacing it is optional (**ASK**). Load `dist/isu-theme.js` in `<head>`
  before the stylesheet, use `<button data-isu-theme-toggle>`, delete the old
  code, and copy each user's saved choice to `isu-theme` once.

### 4.7 Tailwind preset

The preset's own `content` list no longer includes `jsx` and `tsx`. Set
`content` in the app's `tailwind.config.js` with every extension it uses;
otherwise classes used only in those files are not generated.

### 4.8 When components are ready

| How `isu.js` is loaded | Before 3.1.1, markup was upgraded | Since 3.1.1 |
|---|---|---|
| Plain `<script>` | on `DOMContentLoaded` | no change |
| `<script defer>`, `<script type="module">`, bundler entry | while the library's script ran | on `DOMContentLoaded`, before the app's own listeners |
| After `DOMContentLoaded` (`await import()`, injected script) | while the library's script ran | in the next task |

- **Code that uses upgraded components at the top level** of a later deferred
  script or after the import no longer finds them. Move it into a
  `DOMContentLoaded` listener, or call `ISU.init()` first. After a lazy
  `await import('isu-design-system')`, call `init()` before using them.
- **`configure()`** (available since 3.0.0) now applies to this markup when
  called at the top level of a later deferred script or right after the import.
  Move calls out of `DOMContentLoaded` listeners and `async` scripts: there
  they run too late. If the code also calls `init()`, call `configure()` first.
- Workarounds for the old timing, such as loading `isu.js` without `defer` only
  to call `configure()` in time, keep working. Leave them.

## Step 5: Install the agent guide

This gives every later agent the correct markup for the installed version. Run
it in the project root. It also works for vendored and CDN apps; it needs Node
18 or newer, but no `package.json`.

```bash
npx isu-design-system@3.3.0 agents
```

It writes `.agents/skills/isu-design-system/` and
`.claude/skills/isu-design-system/`, and adds one line to `AGENTS.md` (or to
`CLAUDE.md` when that file hides `AGENTS.md`). Commit these files. Afterwards
`.agents/skills/isu-design-system/SKILL.md` is the reference for UI work.

## Step 6: Changes to expect (not regressions)

- Focus rings on buttons, checkboxes and radios appear for keyboard focus only,
  not after a mouse click.
- Dark theme: filled primary buttons are a darker blue, the secondary button is
  lighter than its card, and form, breadcrumb and pagination text is more
  readable.
- Native scrollbars and date inputs follow the dark theme.
- The filled error button is a slightly darker red. Since 3.3.0 the primary,
  success and warning buttons, toasts and completed steps are darker too, and
  toast icons are white.
- Light theme, since 3.3.0: links, badges, alerts, status badges and muted text
  (captions, placeholders) are darker, so small text meets AA contrast. In dark
  theme, muted text and error text are slightly lighter.
- Since 3.3.0 icons in an `isu-toggle-group-item` get their spacing from `gap`;
  an extra margin on the icon no longer adds to it.
- Tooltips show again on hover and focus.
- Open menus are no longer cut off inside scrolling containers.

Built-in texts keep their old mix of Turkish and English. To use one language,
call `configure({ locale: 'tr' })` (optional); where to call it:
[4.8](#48-when-components-are-ready). An app that already called it with `defer`
or a module can now see texts change to the configured language.

Update visual regression snapshots only for differences explained here or in
step 4.

## Step 7: Verify

1. Repeat the searches in step 2. The remaining matches must be intentional.
2. Run the project's build, type check, lint and tests.
3. `npx isu-design-system@3.3.0 agents --check` exits with 0.
4. Run the app and open its main pages. In the browser console:
   - `ISU.version` returns `"3.3.0"` (only when `isu.js` is loaded with a script
     tag or the main entry is imported);
   - there are no errors and no deprecation warnings from the library;
   - `isu.css` and `isu.js` load with status 200;
   - if the app calls `configure({ locale })`, texts of components built from
     `data-isu-*` markup (for example close and copy buttons) use that language.
5. Check in light **and** dark theme (`data-theme="dark"` on `<html>`), if the
   app supports both, and at mobile width:
   - buttons, form fields with an error, alerts and cards;
   - open and close each modal, drawer, menu and tab set with the mouse and the
     keyboard (Tab, arrow keys, Escape);
   - spacing and alignment on pages that matched in 2.2;
   - no screen-reader-only text has become visible;
   - HTMX apps: components still work after a partial swap (`ISU.init(root)`).

If you cannot run the app or a browser, say so in the report and list these
checks for a person to do.

## Step 8: Report

```text
isu-design-system: <old version> -> 3.3.0 (<npm | vendored | CDN>)
Changed: <files and why, by step number>
Search results left on purpose: <list or none>
Checks run: <command -> pass/fail>
Not verified: <list or none>
Decisions needed: <list or none>
```

**Roll back:** restore the previous version in `package.json` and the lock file
(or the previous vendored files) and revert the step 4 changes. The upgrade
does not touch data or servers.
