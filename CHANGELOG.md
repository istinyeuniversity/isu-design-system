# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## 3.8.0 (2027-01-02)

### Features

- Add opt-in EditableTable cell editing, keyboard navigation, read-only mode, custom editors and independent action controls. Inline editing remains the default.
- Support stable row keys, Turkish sorting, pagination, sticky headers and configurable table density. Keep the current page when editing.
- Track changes by cell, restore individual values and protect unsaved drafts on external refresh. Validate all pages and focus the first invalid cell.
- Accept decimal strings with a comma or dot and compare values without floating-point rounding.
- Support Promise-based saves, prevent duplicate submissions and retain edits on failure. Use `saveAsync()` to await the result. Synchronous `save()` still returns a boolean.
- Add a [vanilla JavaScript and React integration guide](docs/EditableTable.md) and Storybook examples with synthetic quote items.

### Upgrading from npm 3.5.0

This release also includes the changes listed under 3.6.0 and 3.7.0 below. Update the stylesheet and JavaScript together.

## 3.7.0 (2027-01-02)

### Features

- Add DualListbox `getSearch`, `setSearch` and `setSourceItems`. Keep pending checks across filtering and transfer only visible enabled records.
- Accept `{ notify: false }` in FilterToolbar `setValues` and `clear` to restore filters without triggering application queries.
- Pass `{ expanded }` to TreeTable folder icon renderers and refresh the icon when its branch changes state.
- Support `isu-control-*` on FilterToolbar, EditableTable and DualListbox roots and declarative hosts. Existing defaults apply when no size is specified.
- Add Pagination sizes from XS to XL, wrap controls on narrow screens and align DataTable paging buttons and page-size selects when a control size is supplied.
- Export `isu-design-system/control-sizes.css` for Tailwind v4 responsive utilities.

### Bug fixes

- Restore Escape handling and focus on repeated Modal opens. Guard duplicate opens and early closes to preserve scroll locking.

### Development

- Update development tools and use Node.js 24 for builds and CI.

## 3.6.0 (2027-01-01)

### Features

- Filter DualListbox candidates independently and clear or focus either search field.
- Format FilterToolbar tags and guard advanced panel closure. Support native HTTP(S) links in NotificationMenu.
- Add EditableTable text limits and per-instance save feedback, TreeTable folder renderers and label toggles, and DataTable row context menu events.
- Run custom FileUpload validation before applying the file count limit.

### Bug fixes

- Preserve FileUpload batch errors when removing an attachment. The next selection or `clear()` clears these errors.

See the [3.5.0 migration guide](docs/agents/vanilla.md#migrating-from-350) for examples and application workarounds that can be removed.

## [3.5.0](https://github.com/istinyeuniversity/isu-design-system/compare/v3.4.0...v3.5.0) (2026-12-31)

### Features

- Add TreeTable, EditableTable, DualListbox, FilterToolbar and NotificationMenu with vanilla JS factories, declarative hosts, Turkish and English labels, and TypeScript declarations.
- Add table presentation options, loading states and DataTable column visibility. Support filtered selection across pages.
- Support dynamic Drawer forms with native validation, footer actions and full-width side panels on mobile.
- Extend FileUpload with multiple files, validation, removal and application-controlled progress and errors.
- Add Tree search, bulk expansion, multiple selection and optional cascading checkboxes.

### Fixes and accessibility

- Keep closed menus out of scroll bounds and fit open menus and popovers to the viewport. Preserve keyboard focus in tables and nested overlays.
- Prevent Escape from closing outer dialogs when dismissing an inner popup. Keep collapsed accordion panels and inactive slides out of the tab order.
- Improve dark theme contrast, focus indicators, touch targets, reduced motion and wrapping of long identifiers. Localize Timeline and Rating accessibility labels.

### Performance and documentation

- Share overlay scroll locking, avoid repeated DataTable filtering and sorting, index TreeTable rows by ID and remove duplicate CSS declarations.
- Organize Storybook by component family, preserving earlier links. Add interactive table and selection guides, form and document examples, bulk assignment and activity history.
- Verify the prepared package version in the publishing workflow instead of incrementing it after tests.

### Upgrading from npm 3.3.0

Load matching CSS and JavaScript bundles. This package includes the 3.3.1 fixes
and 3.4.0 control sizes. Default buttons and inputs are now 44 px high. Use
`sm` for 36 px buttons and `lg` for 52 px inputs. Check local sizing overrides
and remove any workaround that only hides closed menus from table scroll areas.

## [3.4.0](https://github.com/istinyeuniversity/isu-design-system/compare/v3.3.1...v3.4.0) (2026-12-30)

### Features

* **controls:** share height, spacing, typography and icon tokens across form fields and buttons. Sizes from `xs` to `xl` measure 28, 36, 44, 52 and 60 px at the default root font size.
* **forms:** support `data-size` on enhanced controls and use a theme-aware calendar icon.

### Upgrade notes

Load matching CSS and JavaScript bundles. Default buttons grow from 36 to 44 px and text inputs shrink from 52 to 44 px. Use `sm` for 36 px buttons, `xs` for 28 px buttons and `lg` for 52 px inputs.

### [3.3.1](https://github.com/istinyeuniversity/isu-design-system/compare/v3.3.0...v3.3.1) (2026-12-29)


### Bug Fixes

* align timeline and step indicator connectors ([5bf74c4](https://github.com/istinyeuniversity/isu-design-system/commit/5bf74c433caaa81a24b6eee79d2a4d8a8c6d9df2))
* initialize components in modal and drawer templates ([29b11b5](https://github.com/istinyeuniversity/isu-design-system/commit/29b11b5542404055ed591bff9eb3240bff42ae32))

## [3.3.0](https://github.com/istinyeuniversity/isu-design-system/compare/v3.2.1...v3.3.0) (2026-12-25)

Small text and filled buttons meet AA contrast (4.5:1) in both themes. No class or variable is removed and `--isu-primary` stays `#007fff`, but the light theme looks slightly darker: links, badges, alerts, muted text and filled buttons change color, so visual snapshots will differ. Apps that set their own `--isu-primary`, `--success`, `--warning`, `--error` or `--info` should also set the matching `-solid` and `-text` variables (`docs/MIGRATION.md`, 4.5).

### Features

* **tokens:** text colors `--isu-primary-text` (derived from `--isu-primary`), `--success-text`, `--warning-text`, `--error-text`, `--info-text`; fills under white text `--success-solid`, `--warning-solid` (both with `-hover`) and `--info-solid`. The plain colors are for icons, borders and dots
* **charts:** `--isu-chart-1` to `--isu-chart-6`, series colors for both themes; neighbors stay distinguishable with color blindness
* **tag:** `isu-tag` with `isu-tag-gray`, `-blue`, `-green`, `-yellow`, `-orange`, `-red` and `-purple`, for labels whose color the user picks
* **chip:** `isu-chip` and `isu-chip-remove`, selectable or removable; `createChip` and `data-isu-chip`. `data-isu-dismiss` also removes a chip
* **code block:** `isu-code-block`; long lines scroll sideways
* **hero:** `isu-hero` and `isu-hero-image` for readable text over any photo

### Bug Fixes

* **light theme:** links, outline and ghost buttons and active states 5.57:1 on white (was 3.83:1), primary button 4.80:1 (was 3.83:1), success text 7.29:1 (was 2.41:1), warning text 6.84:1 (was 2.07:1), error text 5.91:1 (was 3.44:1), `--text-muted` 5.01:1 (was 2.54:1). `--text-tertiary` also reaches 4.5:1 on `--bg-tertiary`
* **both themes:** white text on success and warning buttons, toasts, success and error FABs and completed steps is at least 4.83:1 (was as low as 1.67:1); toast icons are white
* **dark theme:** readable `isu-badge-secondary`, `isu-status-hr`, `isu-icon-button-danger` and `isu-icon-button-primary`; `--text-muted` 4.99:1 on a card (was 3.19:1); no white gap around focus rings
* **focus:** `isu-focus-ring` draws a 2px outline; its halo alone was about 1.3:1
* **forms:** `select[multiple]` with `isu-select` has no dropdown arrow; checkboxes and radios follow `--isu-primary`
* **data table:** hidden content in `isu-data-table-scroll` no longer widens the page
* **toggle group:** `isu-toggle-group-item` has a gap between icon and text; it replaces margins set on the icon, so they do not add up
* **icon button:** an SVG without a `width` passed to `createIconButton` is visible
* **theme:** switching between light and dark changes every color in one frame; colors no longer fade in layer by layer (up to about 1.3 s on nested content). Applies to `setTheme`, `toggleTheme`, `data-isu-theme-*`, OS and other-tab changes. Hover and focus transitions are unchanged

## [3.2.1](https://github.com/istinyeuniversity/isu-design-system/compare/v3.2.0...v3.2.1) (2026-12-24)

Light theme looks the same. In dark theme only the filled error button changes.

### Bug Fixes

* **dark theme:** white text on the error button meets AA contrast: 4.83:1 (was 2.77:1), 6.47:1 on hover (was 4.83:1). `--error-solid` and `--error-solid-hover` now have the light theme values; app CSS that uses `--error-solid` as a text color should use `--error` in dark theme, as `isu-form-error` does

## [3.2.0](https://github.com/istinyeuniversity/isu-design-system/compare/v3.1.1...v3.2.0) (2026-12-24)

Apps that keep their own copy of the shared pages (e.g. in the reverse proxy) should copy them again. If these pages are served under a strict CSP, `img-src` must allow `data:`; otherwise the browser blocks the favicon.

### Features

* **pages:** the ISU favicon is embedded in `503.html`, `404.html`, `403.html`, `500.html` and `maintenance.html` as a `data:` URI, so the tab shows it without a network request. It is readable on light and dark tabs

## [3.1.1](https://github.com/istinyeuniversity/isu-design-system/compare/v3.1.0...v3.1.1) (2026-12-22)

With `isu.js` on `defer` or imported as a module, `data-isu-*` markup is now upgraded on `DOMContentLoaded` instead of while the script runs. Code at the top level of a later deferred script that uses the upgraded components should move to a `DOMContentLoaded` listener, or call `ISU.init()` first. When the library is loaded after `DOMContentLoaded`, the markup is upgraded in the next task.

### Bug Fixes

* **configure:** `configure({ locale, labels, assetsPath })` called in a later deferred script, right after the import, or in the `onload` handler of an injected script now applies to auto-initialized `data-isu-*` markup; before, those components kept the historical default texts. Where to call it: `docs/agents/vanilla.md`

## [3.1.0](https://github.com/istinyeuniversity/isu-design-system/compare/v3.0.0...v3.1.0) (2026-12-21)

Light theme looks the same. Apps that set their own `--isu-primary` should also set `--isu-primary-solid` and `--isu-primary-solid-hover`; filled buttons now take their color from these. Apps that only use `var(--isu-primary)` need no change.

### Features

* **tokens:** `--isu-primary-solid` and `--isu-primary-solid-hover` for primary fills under white text or icons; `--isu-primary` stays the link, icon, border and focus color

### Bug Fixes

* **dark theme:** white text on primary fills meets AA contrast: 5.17:1 (was 2.54:1), 6.70:1 on hover (was 3.68:1). Applies to the primary button, outline button hover, FAB, selected toggle group item, active step, selected date, pressed number input button, score display and skip link; the icon of the primary icon button is now 3.49:1 (was 1.72:1, 3:1 required)

## [3.0.0](https://github.com/istinyeuniversity/isu-design-system/compare/v2.8.0...v3.0.0) (2026-12-18)

The only breaking change is the removal of the React and JSON Forms integrations. Markup, `isu-*` class names, vanilla factory options and default texts from 2.x keep working. (2.9.0 was prepared but never published; its changes are part of this release.)

### ⚠ BREAKING CHANGES

* **react:** the `isu-design-system/react` and `isu-design-system/jsonforms` entry points are removed, together with the optional `react`, `react-dom` and `@jsonforms/*` peer dependencies. Use the `isu-*` classes (e.g. React `className`) and the vanilla API / `data-isu-*` attributes instead; see `docs/agents/classes.md`

### Features

* **agents:** `npx isu-design-system agents` installs the agent guide into a project as a skill (`.agents/skills/isu-design-system/`, plus a Claude Code stub in `.claude/skills/`) and points `AGENTS.md` / `CLAUDE.md` at it; works for apps that copy `isu.css` / `isu.js` too. `--check` exits 1 when the copy is stale. The guide also explains why the library works the way it does
* **theme:** one theme API for every stack: `initTheme`, `setTheme`, `getTheme`, `getThemePreference`, `toggleTheme`, `onThemeChange` and `getThemeScript` from the main entry, as the standalone subpath `isu-design-system/src/js/theme.js`, and as the tiny `dist/isu-theme.js` boot script; `data-isu-theme-toggle` / `data-isu-theme-set` buttons work without extra code. Light and dark colors are generated from `tokens/theme-*.json`
* **combobox:** searchable `createCombobox` and `data-isu-combobox`; responsive form layouts with shared width tokens
* **date range picker:** `createDateRangePicker` and `data-isu-date-range-picker`, sharing the calendar logic with the date picker
* **toast:** central `toast` manager with a queue and deduplication of identical messages
* **popover:** `createPopover` and `data-isu-popover`; menus, modals, drawers and popovers share one popup and focus behavior

* **pages:** shared `404.html`, `403.html` and `500.html` in `dist/` (also resolvable as `isu-design-system/404.html` etc.): self-contained, Turkish/English from the browser language, light/dark from the OS. 404/403 offer "home" and "back", 500 offers "try again" and "home". Serving examples for nginx, Django and FastAPI in `docs/agents/pages.md`
* **pages:** the maintenance page is now `dist/503.html` (also `isu-design-system/503.html`), named after the status it is served with
* **pages:** page sources moved to `src/pages/` with shared `base.css`; `npm run build:maintenance` is now `npm run build:pages`
* **types:** TypeScript declarations for the whole vanilla API, generated from JSDoc into `dist/types` (`npm run build:types`, part of `npm run build`). The main entry (`import`) and per-file imports (`isu-design-system/src/components/<Name>.js`) resolve them; options, return types and instance methods (`table.setPage`, `tabs.setValue`, …) are checked. `createDataTable<Row>` is generic over the row type
* **i18n:** `configure({ locale: 'tr' | 'en', labels, assetsPath })`, `getConfig()` and `getMessages(locale)`. Every built-in text (close buttons, pagination, table, multi-select, date picker, file upload, …) can be switched to one language or overridden per key. Without `configure()` the historical defaults are unchanged
* **exports:** `createMenu`, `createIconButton`, the form factories (`createInput`, `createTextarea`, `createSelect`, `createCheckbox`, `createRadio`, `createFormGroup`), the feedback factories (`createAlert`, `createBadge`, `createSpinner`, `createProgressBar`, `createToast`, `createLoadingOverlay`) and the typography factories are now exported from the main entry and `window.ISU`
* **pagination:** `createPagination` works: `onPageChange(page)` with buttons, or real links with `getHref(page)`; `maxVisible`, `aria-current="page"`, localized labels, and `getPage` / `setPage` / `setTotal` instance methods
* **alert / toast:** `variant` option (same values as before), `role="alert"` for error/warning and `role="status"` otherwise; the dismiss button has an accessible label
* **progress bar:** `role="progressbar"` with `aria-value*` and a `label` option
* **classes first:** `docs/agents/classes.md` documents copyable markup for every component — `isu-*` classes for the look, `data-isu-*` for behavior — usable from any stack (templates, HTMX, React `className`). `npm test` renders every example and checks that every class in it exists and every `data-isu-*` attribute is handled
* **declarative behavior:** new `data-isu-*` attributes that work on the app's own markup: `data-isu-menu` (dropdown menu; items keep their links, forms and `hx-*`), `data-isu-date-picker` (ISU calendar on an `<input>`, submits `YYYY-MM-DD`), `data-isu-sidebar` (collapsible groups), `data-isu-copy-link`, and click actions `data-isu-close` (closes the surrounding modal/drawer), `data-isu-dismiss` (removes an alert/banner/toast), `data-isu-nav-toggle` (navbar mobile menu)
* `init` is also a named export (same as `initAuto` / `ISU.init`)
* **forms:** `aria-invalid="true"` shows the error style on `isu-input`, `isu-select`, `isu-textarea` (the `error` class still works)
* **alert:** `isu-alert-body` is the row wrapper of the alert (the old `isu-alert-icon` wrapper keeps working)
* **docs:** a guide for AI coding agents ships in the package (`docs/agents/`): layer choice, component catalog, theming, maintenance page. Install it into a project with `npx isu-design-system agents` (see above). `npm test` fails when an export is missing from the catalog

### Bug Fixes

* **dark theme:** form, breadcrumb, pagination and logo text use theme colors instead of fixed grays, so they stay readable in dark mode; the dark secondary button no longer blends into cards
* **menu / popover:** menus and popovers stay visible inside scrolling containers instead of being clipped
* **focus:** buttons, checkboxes, radios and `isu-focus-ring` show their focus ring only for keyboard focus (`:focus-visible`); nav links use the library's focus outline
* **button:** the error button meets AA contrast through the new `--error-solid` token (4.83:1 in light)
* **css:** every `isu-*` utility is shipped in `dist/isu.css`; the text scale is documented
* **tooltip:** tooltips show again on hover and keyboard focus (the rule was lost in the Tailwind v4 migration); tooltips inside an open modal or drawer are no longer always visible
* **storybook:** the shared pages are shown under Pages; the *Integrations / JSON Forms* example was removed (form fields are shown under their components; renderer behavior is covered by tests)
* **pagination:** page links no longer log to the console and point to `#`
* **navigation:** the legacy `createTabs` in `src/components/Navigation.js` switches tabs instead of logging; breadcrumb marks the current page with `aria-current`
* **nav bar:** `brand` is inserted as text, not HTML (XSS); new `brandHref` option
* **logo:** no longer guesses Storybook from the page URL; SVGs load from `configure({ assetsPath })` (default `/assets/logos`, as before)
* **footer:** the default copyright year is the current year instead of 2025
* every factory can be called without arguments (`createX()`), as the docs showed
* factories no longer emit Tailwind utility classes that are missing from `dist/isu.css` when the consuming app does not run Tailwind (badge sizes, feedback icons, card, logo, checkbox/radio layout); the look is unchanged
* **storybook:** the `outline-solid` button variant control is now `outline`
* **avatar group:** the "+N" label is localized
* **storybook:** a *Dil* toolbar switches the built-in texts between Turkish, English and no `configure()`

### Deprecations (still work, warn once in the console)

* **pages:** `dist/maintenance.html` / `isu-design-system/maintenance.html` is still built as an identical copy of `503.html` (a file, so no console warning); it will be removed in a later major release

* `createAlert` / `createToast` option `type` → use `variant`
* `createIconButton` `variant: 'danger'` → use `'error'`
* `createTabs` from `src/components/Navigation.js` → use `createTabs` from the main entry (`src/components/Tabs.js`)

## [2.8.0](https://github.com/istinyeuniversity/isu-design-system/compare/v2.7.3...v2.8.0) (2026-12-17)

### Features

* **maintenance:** shared maintenance page at `dist/maintenance.html` (also resolvable as `isu-design-system/maintenance.html`) for apps to show while they are down or being rebuilt. The page is a single self-contained file: Poppins / Space Grotesk fonts and the logo are inlined, so it makes no network requests. Language follows the system language (Turkish for `tr*`, English otherwise), theme follows the OS or `data-theme`, animations respect `prefers-reduced-motion`, and the page refreshes itself every 30 seconds (also without JavaScript) so users return to the app as soon as it is back
* **maintenance:** `npm run build:maintenance` builds the page from `src/maintenance/` and runs as part of `npm run build`; `npm run test:pack` now fails if the page is missing from the tarball or references external resources

## [2.7.3](https://github.com/istinyeuniversity/isu-design-system/compare/v2.7.2...v2.7.3) (2026-11-11)

### Bug Fixes

* **react:** `isu-design-system/react` no longer re-exports the JSON Forms renderers, so it builds without `@jsonforms/core` / `@jsonforms/react` installed (Vite/Rolldown `MISSING_EXPORT` errors). JSON Forms stays available from `isu-design-system/jsonforms` — if you imported `isuRenderers` / `isuCells` from `isu-design-system/react`, switch to `isu-design-system/jsonforms`
* **react:** compiled ESM in `dist/react` now uses explicit `.js` extensions in relative imports, so the package loads under Node's ESM resolver (Vitest, Jest ESM, SSR) instead of failing with `ERR_UNSUPPORTED_DIR_IMPORT`; the React layer is now built with `"module": "NodeNext"` so an extensionless import fails the build
* **react:** test and Storybook files are no longer shipped in `dist/react`
* add a `default` condition to the `./react` and `./jsonforms` exports
* export every factory on the `ISU` object as a named ESM export as well — 32 factories (`createButton`, `createCard`, `createTable`, `createPagination`, `createLogo`, …) were previously reachable only through the default export

### Improvements

* CI (`build.yml`, and `publish.yml` before publishing) now runs `npm test`, `npm run lint:pkg` (publint) and `npm run test:pack`, which packs the tarball and imports every public entry with Node to catch packaging regressions

## [2.7.2](https://github.com/istinyeuniversity/isu-design-system/compare/v2.7.1...v2.7.2) (2026-11-04)

### Improvements

* keep **ISUMultiSelect** domain-agnostic: default chrome is generic (`Seçiniz`, `N seçenek seçili`, `Tümünü seç`, `Temizle`) and overridable; option values and labels are opaque strings supplied by the consumer

## [2.7.1](https://github.com/istinyeuniversity/isu-design-system/compare/v2.7.0...v2.7.1) (2026-11-04)

### Improvements

* complete **ISUMultiSelect** / **ISUFilterSelect** for production filters: native `<select multiple>` or CSS selector as the constructor target, checkbox “Tümünü seç”, Temizle action, closed-state summary, `is-open` / `is-error` / `is-disabled`, optional `isu-badge` chips, live region, Escape / outside pointerdown / arrow-key focus, and panel CSS in `dist/isu.css` so apps do not need Tailwind utilities (`absolute`, `z-50`, `max-h-64`, `w-64`)
* keep initial selection limited to `selectedValues` / `defaultSelectedValues` / native selected options — no hardcoded status defaults

## [2.7.0](https://github.com/istinyeuniversity/isu-design-system/compare/v2.6.0...v2.7.0) (2026-11-04)

### Features

* add reusable **MultiSelect** filter (`createMultiSelect` / `ISUMultiSelect`) with checkbox popover, search, select-all/clear actions, hidden-input form values, `data-isu-multi-select` auto-init, and `isu-multi-select-*` CSS namespace

## [2.6.0](https://github.com/istinyeuniversity/isu-design-system/compare/v2.5.0...v2.6.0) (2026-10-08)

### Features

* add **React component layer** under `src/react/components` mirroring core ISU form and feedback primitives (TextInput, TextArea, Select, MultiSelect, Rating, DatePicker, FormField, Label, ValidationMessage, SectionDescription, Button, Card, Alert, EmptyState, LoadingState) with full controlled usage support, `value` / `defaultValue` / `onChange`, `disabled` / `readOnly` / `required`, and `aria-*` props; all styling continues to use existing `isu-*` CSS classes and tokens
* add **JSON Forms React renderer set** (`isuRenderers`, `isuCells` exported from `isu-design-system/jsonforms`) providing custom renderers for string, multiline string, enum, multi-enum, number, rating (`format: 'rating'`), date (`format: 'date'`), label and group/section layouts, wired via `rankWith` testers so default JSON Forms behavior is preserved
* add React-based Storybook examples demonstrating controlled usage, disabled / read-only / required / error states, and a full JSON Forms example form covering text, long text, single choice, multiple choice, rating, date and section description, while still using the existing Tailwind v4 + HTML Storybook pipeline

### Improvements

* extend package `exports` to expose `isu-design-system/react` and `isu-design-system/jsonforms` entry points with ESM + TypeScript declarations in `dist/react`, without impacting existing IIFE, ESM or CSS consumers
* declare `react`, `react-dom`, `@jsonforms/core`, and `@jsonforms/react` as **peerDependencies** (and optional where appropriate) so vanilla CSS/JS users are not forced to install React; add a minimal Vitest-based test suite for React components and JSON Forms testers

## [2.5.0](https://github.com/istinyeuniversity/isu-design-system/compare/v2.4.0...v2.5.0) (2026-05-15)


### Features

* add **DatePicker** component (`createDatePicker`) — input + popover calendar with Turkish locale by default (`DD.MM.YYYY`, Pzt-Paz, Ocak-Aralık), `min` / `max` bounds, custom `disableDates(date)` callback, manual typed entry, "Bugün" / "Temizle" footer buttons, and full keyboard navigation (Arrow keys / PageUp-Down for months / Shift+PageUp-Down for years / Home-End / Enter / Esc) using the combobox ARIA pattern
* add **ImageSlider** component (`createImageSlider`) for image carousels in a distinct `.isu-image-slider-*` namespace (separate from the form-input `.isu-slider-*`); supports autoplay with pause on hover / focus / hidden tab, loop or bounded mode, prev/next arrows, dot indicators, keyboard navigation, and `prefers-reduced-motion`
* add **ToggleGroup** factory (`createToggleGroup` in Button.js) — semantic segmented control with single (radiogroup) and multiple (aria-pressed) modes, vertical orientation, arrow-key navigation; visually similar to `Tabs` pills but stores a form value instead of switching panels
* add **Tree** component (`createTree`) with full ARIA tree pattern — recursive nesting, expand/collapse with chevron toggle, selection state with roving tabindex, optional icon and badge slots, and keyboard navigation (Arrow keys / Home-End / Enter / Space); extends existing `.isu-tree-*` CSS with `.isu-tree-row`, `.isu-tree-row-selected`, `.isu-tree-icon`, `.isu-tree-badge`, `.isu-tree-toggle-empty`
* add **DescriptionList** component (`createDescriptionList`) — semantic `<dl>` for label-value pairs (profile pages, order summaries) with horizontal and stacked layouts and sm/md/lg sizes; supports Element-valued items so badges / avatars / inline-edits can be embedded
* add **InlineEdit** component (`createInlineEdit`) — click-to-edit text field with Enter commit / Esc cancel, optional validation callback, textarea mode (Ctrl+Enter to commit), edit-affordance icon on hover/focus, and disabled state
* add **Splitter** component (`createSplitter`) — drag-resizable two-panel layout (horizontal or vertical) with mouse + touch + keyboard (Arrow keys, Shift+Arrow = 5%, Home/End) support, per-panel `minSize`, `defaultSize`, and `role="separator"` semantics
* add **DataTable** factory (`createDataTable` in Table.js) alongside the existing `createTable` — sortable headers with three-state cycle (asc → desc → none), debounced global search via embedded `createSearchbar`, client-side pagination with page-size selector, single/multi row selection (checkbox + select-all with indeterminate state), sticky header, comfortable/compact density, custom `column.render(row)`, embedded empty state via `createEmptyState`, and resizable columns with Excel-like behavior (per-column width snapshot on first drag, `<colgroup>`-managed widths, table grows wider than container with horizontal scroll). Lives under `.isu-data-table-*` namespace — existing `createTable` and `.isu-table-*` are fully untouched and backward compatible
* add **NumberInput** component (`createNumberInput`) — numeric input with `−` / `+` stepper buttons, `min` / `max` / `step` / `precision` (decimals), configurable `width`, ARIA `spinbutton` semantics, and keyboard navigation (Arrow keys step, PageUp/Down ×10, Home/End jump to bounds)
* add **PinInput** component (`createPinInput`) — N-box OTP / verification code input with auto-advance between boxes, backspace-back, left/right arrow navigation, paste-distribute (entire pasted code spreads across the boxes), numeric or alphanumeric modes, optional masking, and `onComplete` callback fired when all boxes are filled
* add **Banner** component (`createBanner` in Feedback.js) — page-level alert strip filling the gap between inline `Alert` and transient `Toast`; info/success/warning/error variants with left-border accent, optional action button slot, dismissible by default, and `sticky` mode for pinning to the top of scrolling content
* add Storybook stories for every new component using İstinye Üniversitesi reference data (öğretim üyeleri, fakülteler, bölümler, ders kodları, OBS senaryoları) so consumers can see realistic dataset shapes
* add Turkish locale strings as defaults across new components (DatePicker month / weekday / button labels, DataTable footer / empty-state / pagination labels, Banner content samples, NumberInput / PinInput aria-labels)
* add `CLAUDE.md` documenting project rules (CSS `isu-` namespace policy, factory signature conventions, accessibility requirements, idempotent declarative-API registration, version-bump locations) and high-level architecture for future contributors


### Improvements

* visible custom scrollbars on `.isu-data-table-scroll` for both light and dark themes (12px always-visible thumb instead of macOS auto-hide; matching `scrollbar-color` for Firefox)
* always-visible column resize handles on `.isu-data-table` headers — 2px neutral vertical bar at each cell's right edge, thicker and primary-colored on hover or during drag
* sticky-header background applied to `.isu-data-table-sticky thead th` so body rows do not bleed through during scroll
* `.isu-data-table` and `.isu-data-table-scroll` now flex-fill a height-constrained parent (`flex: 1 1 auto; min-height: 0`), which is required for sticky thead to engage; inert in non-flex parents so existing usage is not affected
* expose every new factory on the global `window.ISU` object and via named exports: `createDatePicker`, `createImageSlider`, `createToggleGroup`, `createTree`, `createDescriptionList`, `createInlineEdit`, `createSplitter`, `createDataTable`, `createNumberInput`, `createPinInput`, `createBanner`


### Fixes

* **css**: a stray leading token in `src/css/isu.css` caused `dist/isu.css` to be unparseable by PostCSS — Storybook failed pre-transform with "Unknown word yap" on the first `@import`; cleaned the source so the Tailwind v4 pipeline produces valid output again

## [2.4.0](https://github.com/istinyeuniversity/isu-design-system/compare/v2.3.0...v2.4.0) (2026-04-20)


### Features

* ship a bundled IIFE JS distribution at `dist/isu.js` that exposes a global `window.ISU` API with every factory function (`createDrawer`, `createModal`, `createAccordion`, `createTabs`, `attachTooltip`, `createSwitch`, ...)
* ship an ESM bundle at `dist/isu.esm.js` for module-based consumers
* add declarative **data-attribute auto-init** (`data-isu-drawer-target`, `data-isu-modal-target`, `data-isu-accordion`, `data-isu-tabs`, `data-isu-tooltip`, `data-isu-switch`) so interactive components work in server-rendered apps (e.g. ASP.NET MVC Razor) with zero hand-written JavaScript
* include `src/` sources in the published tarball so individual modules (`isu-design-system/src/components/Drawer.js`) can be imported in bundler-based projects


### Fixes

* **package**: the published npm tarball previously only contained `dist/isu.css`; interactive components (Drawer, Accordion, Modal, Tabs, Tooltip, Switch) were unusable via plain HTML. They now work out-of-the-box by adding a single `<script src=".../dist/isu.js" defer></script>` tag.

## [2.3.0](https://github.com/istinyeuniversity/isu-design-system/compare/v2.2.2...v2.3.0) (2026-04-17)


### Features

* extend component library and harden accessibility ([1d7232c](https://github.com/istinyeuniversity/isu-design-system/commit/1d7232c3d47bc02471e1973d4d3341f96e0f4a1d))

## [2.2.0](https://github.com/istinyeuniversity/isu-design-system/compare/v2.1.1...v2.2.0) (2025-11-13)

### Features

* add components required for Akademik Atama ve Yükseltme project
* add Timeline component for process tracking with completed/active/pending states
* add Step Indicator component for multi-step forms with responsive design
* add File Upload component with drag & drop support and keyboard accessibility
* add Requirement Check component for validation display (met/not-met states)
* add Score Display component with gradient background for metrics
* add Table component with hover effects and responsive design
* add Card variants: hover-lift and stat-card for enhanced card displays
* add Navigation Link component with active state support
* add Toast Notification component with success/error/info/warning variants
* add Status Badge variants (in-progress, pending, hr, completed, rejected)
* add Organization Tree component with expand/collapse functionality
* add Card Header component
* add View Container component with fade-in animation
* add Stat Card internal components (icon, content, label, value)
* add Icon Placeholder component
* add Footer component with responsive grid layout (JavaScript component and Storybook stories)
* add App Wrapper component for sticky footer layout
* add Form Step component for multi-step forms
* add Language Button component for language selection
* add prefix-less class aliases for all components (backward compatibility)
* add comprehensive dark mode support for all new components
* add Storybook stories for all new components with multiple examples
* add WCAG2 AA accessibility compliance (ARIA attributes, focus states, keyboard navigation)

### Improvements

* enhance Card component with variant support (hover-lift, stat-card)
* improve responsive design for Step Indicator (vertical layout on mobile)
* add accessibility features: focus states, keyboard navigation, ARIA attributes
* add WCAG2 AA compliance: skip links, reduced motion support, visible focus indicators
* update README.md with comprehensive documentation for new components
* add animation effects (pulse-glow) for active states in Timeline and Step Indicator
* fix Storybook logo asset paths with staticDirs configuration
* update Storybook to version 8.6.14 for better addon compatibility
* add error handling for logo loading

## [2.1.0](https://github.com/istinyeuniversity/isu-design-system/compare/v2.0.0...v2.1.0) (2025-11-01)

### Features

* add comprehensive dark theme system with semantic colors and smooth transitions
* add Tailwind preset for easy integration
* add theme toggle functionality to demo page
* add modern package.json exports and engine requirements
* update project structure with better organization

### Improvements

* update .gitignore for better IDE file handling
* clean up project structure by removing unnecessary files
* enhance component library with all UI elements
* improve documentation and examples

## [2.0.0](https://github.com/istinyeuniversity/isu-design-system/compare/v1.1.0...v2.0.0) (2025-10-31)

### ⚠ BREAKING CHANGES

* Component structure reorganized into modular system

### Features

* add comprehensive component library ([04102af](https://github.com/istinyeuniversity/isu-design-system/commit/04102af13619740bddf50c7d1a0f4ef0d97b2275))

## 1.1.0 (2025-10-31)

### Features

* add standard-version for automated semantic versioning ([15f611d](https://github.com/istinyeuniversity/isu-design-system/commit/15f611d2742134a4193432adb6a51e3d98579a82))
