# ISU Design System

[![Build](https://github.com/istinye-university/isu-design-system/actions/workflows/build.yml/badge.svg)](https://github.com/istinye-university/isu-design-system/actions)
[![npm version](https://img.shields.io/npm/v/isu-design-system.svg)](https://www.npmjs.com/package/isu-design-system)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.x-38BDF8?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

Official design system for Istinye University. A Tailwind CSS-based component library and style guide with comprehensive documentation.

## 🚀 Installation

```bash
npm install isu-design-system
```

## 📖 Usage

### Direct HTML Usage (CSS only)
```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <link rel="stylesheet" href="path/to/node_modules/isu-design-system/dist/isu.css" />
</head>
<body>
  <button class="isu-button-primary">Primary Button</button>
  <button class="isu-button bg-neutral text-gray-800 border border-gray-300">Secondary Button</button>
</body>
</html>
```

### Plain HTML / Server-Rendered Apps (CSS + JS)

The recommended way to use the library in any stack is **`isu-*` classes for the look and `data-isu-*` attributes for behavior**. Copyable markup for every component, and every attribute, is in [`docs/agents/classes.md`](docs/agents/classes.md).

Interactive components (Drawer, Modal, Menu, Popover, Accordion, Tabs, Tooltip, Switch, Date picker, Multi select, dismissible alerts, navbar mobile menu, sidebar groups) require the JavaScript bundle. Add the `dist/isu.js` IIFE bundle; it auto-initializes any element with `data-isu-*` attributes on `DOMContentLoaded` and also exposes a global `window.ISU` for imperative use.

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <link rel="stylesheet" href="/node_modules/isu-design-system/dist/isu.css" />
  <script src="/node_modules/isu-design-system/dist/isu.js" defer></script>
</head>
<body>
  <!-- Drawer trigger + hidden template -->
  <button class="isu-button-primary" data-isu-drawer-target="#profileDrawer">Open Drawer</button>
  <template id="profileDrawer" data-isu-drawer data-side="right" data-size="md" data-title="Profile">
    <p>Put any HTML here. The drawer is mounted on trigger click.</p>
    <button class="isu-button-primary">Save</button>
  </template>
</body>
</html>
```

#### ASP.NET MVC / Razor (.cshtml)

Install the package with npm and expose `node_modules/isu-design-system/dist/` as a static folder, or copy `dist/isu.js` and `dist/isu.css` under `wwwroot/lib/isu/`. Reference them in `Views/Shared/_Layout.cshtml`:

```html
<!-- _Layout.cshtml <head> -->
<link rel="stylesheet" href="~/lib/isu/isu.css" asp-append-version="true" />
<script src="~/lib/isu/isu.js" defer asp-append-version="true"></script>
```

Then use declarative markup in any view:

```html
@* Views/Home/Index.cshtml *@
@{
    ViewData["Title"] = "Home Page";
}

<div class="isu-container">
    <button class="isu-button-primary" data-isu-drawer-target="#demoDrawer">Open Drawer</button>

    <template id="demoDrawer"
              data-isu-drawer
              data-side="right"
              data-size="md"
              data-title="Details">
        <p>This content is cloned into the drawer each time it opens.</p>
    </template>

    <div data-isu-accordion data-type="single" data-collapsible="true">
        <div data-isu-accordion-item data-value="a" data-default-open>
            <div data-isu-accordion-title>Section 1</div>
            <div data-isu-accordion-body>Content 1</div>
        </div>
        <div data-isu-accordion-item data-value="b">
            <div data-isu-accordion-title>Section 2</div>
            <div data-isu-accordion-body>Content 2</div>
        </div>
    </div>
</div>
```

#### FastAPI (Python + Jinja2)

Install the package with npm and copy `dist/isu.css` + `dist/isu.js` under `static/vendor/isu/` (or mount `node_modules/isu-design-system/dist` as a static route). Typical project layout:

```
myapp/
  main.py
  static/
    vendor/
      isu/
        isu.css
        isu.js
  templates/
    base.html
    index.html
```

Wire up static files and Jinja2 in `main.py`:

```python
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

app = FastAPI()
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")


@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})
```

Reference the CSS and JS bundle in `templates/base.html`:

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{% block title %}ISU App{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', path='vendor/isu/isu.css') }}" />
  <script src="{{ url_for('static', path='vendor/isu/isu.js') }}" defer></script>
</head>
<body>
  {% block content %}{% endblock %}
</body>
</html>
```

Then use declarative markup in `templates/index.html`:

```html
{% extends "base.html" %}
{% block title %}Home{% endblock %}

{% block content %}
<div class="isu-container p-6">
  <button class="isu-button-primary" data-isu-drawer-target="#demoDrawer">Open Drawer</button>

  <template id="demoDrawer"
            data-isu-drawer
            data-side="right"
            data-size="md"
            data-title="Details">
    <p>This content is cloned into the drawer each time it opens.</p>
  </template>

  <div class="mt-6" data-isu-accordion data-type="single" data-collapsible="true">
    <div data-isu-accordion-item data-value="a" data-default-open>
      <div data-isu-accordion-title>Section 1</div>
      <div data-isu-accordion-body>Content 1</div>
    </div>
    <div data-isu-accordion-item data-value="b">
      <div data-isu-accordion-title>Section 2</div>
      <div data-isu-accordion-body>Content 2</div>
    </div>
  </div>
</div>
{% endblock %}
```

For HTMX or other partial-response flows, call `ISU.init(newRoot)` after each swap so newly inserted `data-isu-*` elements get wired up:

```html
<body hx-on::after-swap="ISU.init(event.detail.target)">
```

### Declarative Data-Attribute API Reference

All data attributes go on the elements shown. If new markup is inserted after page load (AJAX, partial views), call `window.ISU.init()` to rescan the DOM. The initializer is idempotent.

#### Drawer
```html
<button data-isu-drawer-target="#myDrawer">Open</button>

<template id="myDrawer"
          data-isu-drawer
          data-side="right"                <!-- left | right | top | bottom -->
          data-size="md"                   <!-- sm | md | lg | xl -->
          data-title="My Drawer"
          data-form-actions="true"         <!-- optional: wires single <form> submit/cancel footer -->
          data-submit-label="Kaydet"
          data-cancel-label="Vazgeç"
          data-close-on-backdrop="true"
          data-close-on-escape="true"
          data-closable="true">
  <form>...</form>
</template>
```

#### Modal
```html
<button data-isu-modal-target="#myModal">Open</button>

<template id="myModal"
          data-isu-modal
          data-size="md"                   <!-- sm | md | lg | xl | full -->
          data-title="Confirm"
          data-description="Optional subtitle"
          data-close-on-backdrop="true"
          data-close-on-escape="true">
  <p>Modal body HTML...</p>
</template>
```

#### Accordion
```html
<div data-isu-accordion
     data-type="single"                   <!-- single | multiple -->
     data-collapsible="true"
     data-ghost="false"
     data-heading-level="3">
  <div data-isu-accordion-item data-value="a" data-default-open>
    <div data-isu-accordion-title>Title</div>
    <div data-isu-accordion-body>Body HTML</div>
  </div>
  <div data-isu-accordion-item data-value="b" data-disabled>
    <div data-isu-accordion-title>Disabled Item</div>
    <div data-isu-accordion-body>...</div>
  </div>
</div>
```

#### Multi Select / Filter Select

`ISUMultiSelect` / `ISUFilterSelect` replaces a native `<select multiple>` with an accessible checkbox popover.

The component does not own option lists, value codes, or domain copy. Pass `options` (or a native `<select>`) from the application. Values are opaque strings; the widget never interprets codes.

Built-in UI chrome (overridable via constructor options or `data-*`):

- `placeholder` → `Seçiniz`
- `summaryLabel` → `(count) => \`${count} seçenek seçili\``
- `selectAllLabel` → `Tümünü seç`
- `clearLabel` → `Temizle`

Closed-state summary:

- no selection → `placeholder`
- one selection → that option’s label
- several selections → `summaryLabel(count)`

The panel, scroll, shadow, spacing, dark mode, disabled and error states live in `dist/isu.css` (`isu-multi-select-*`). Applications should not depend on Tailwind utilities such as `absolute`, `z-50`, `max-h-64`, or `w-64`.

Initial selection comes only from `selectedValues`, `defaultSelectedValues`, `data-selected-values`, or the native select’s current `selected` options. Which options start selected is an application rule.

Native select (recommended for filters):

```html
<select id="filter" multiple>
  <option value="a">Seçenek A</option>
  <option value="b">Seçenek B</option>
  <option value="c">Seçenek C</option>
</select>
```

```js
const filter = new ISU.ISUMultiSelect('#filter');

filter.getValue();
filter.setValue(['a', 'b']);
filter.clear();
filter.selectAll();
```

Override chrome and supply application options:

```js
new ISU.ISUMultiSelect('#filter', {
  placeholder: 'Tüm kayıtlar',
  summaryLabel: (count) => `${count} kayıt seçili`,
  selectAllLabel: 'Tümünü seç',
  clearLabel: 'Temizle'
});
```

Option-list host:

```js
new ISU.ISUMultiSelect(container, {
  options: [
    { value: 'a', label: 'Seçenek A' },
    { value: 'b', label: 'Seçenek B' }
  ],
  selectedValues: ['a'],
  showBadges: false
});
```

Declarative host (`data-isu-multi-select` or `data-isu-filter-select`):

```html
<div
  class="isu-multi-select"
  data-isu-multi-select
  data-options='[
    {"value":"a","label":"Seçenek A"},
    {"value":"b","label":"Seçenek B"},
    {"value":"c","label":"Seçenek C"}
  ]'
  data-selected-values='["a","b"]'
  data-placeholder="Seçiniz"
  data-name="filter">
</div>
```

The widget emits a bubbling `change` event whose `event.detail.values` is the selected value array. A wrapped native `<select multiple>` stays in sync for form submit. Keyboard: Arrow keys in the panel, Escape closes and returns focus to the trigger, outside pointerdown closes the panel.

For native form compatibility, point `data-native-select` at an existing `<select multiple>` (or pass `nativeSelect` in the constructor). The selected options stay synchronized, so the browser submits them using the normal select behavior. Without a native select, set `data-name`/`name` and the component creates one hidden input per selected value.

Supported state attributes include `data-disabled`, `data-error`, and `data-searchable="true"`. The trigger exposes `aria-haspopup="listbox"`, `aria-expanded`, and `aria-controls`; the panel uses `role="listbox"` with `aria-multiselectable="true"`. Escape closes the panel and restores trigger focus; clicking outside closes it.

#### Tabs

```html
<div data-isu-tabs
     data-orientation="horizontal"        <!-- horizontal | vertical -->
     data-variant="line"                  <!-- line | pills -->
     data-size="md"                       <!-- sm | md | lg -->
     data-default-value="overview">
  <div data-isu-tab data-value="overview" data-label="Overview">
    Overview panel HTML
  </div>
  <div data-isu-tab data-value="details" data-label="Details">
    Details panel HTML
  </div>
</div>
```

#### Tooltip
```html
<button data-isu-tooltip="Hint text" data-placement="top">?</button>
```

#### Popover

Use a popover for details or a small interactive form beside a button.

```js
const details = ISU.createPopover({
  trigger: 'Application details',
  content: 'You can edit your draft until the deadline.',
  placement: 'bottom-start',
});
document.body.append(details);
```

Pass a live element as `content` to keep its listeners. Strings are plain text.
The returned element exposes `open()`, `close()`, `toggle()` and `isOpen()`.
For server-rendered content see the [popover markup](docs/agents/classes.md#popover).

#### Dropdown menu
```html
<div class="isu-menu-root" data-isu-menu>
  <button type="button" class="isu-button isu-button-outline">Actions</button>
  <div class="isu-menu isu-menu-bottom-start">
    <a class="isu-menu-item" href="/edit">Edit</a>
    <button type="button" class="isu-menu-item isu-menu-item-danger" hx-delete="/item/1">Delete</button>
  </div>
</div>
```
The items stay your own elements (links, form buttons, `hx-*`); isu.js adds the menu roles, keyboard navigation and open/close.

#### Date picker, date range picker & combobox
```html
<input name="birth_date" data-isu-date-picker value="2001-05-14" min="1950-01-01" required>
<div data-isu-date-range-picker><input name="starts_on" type="date"><input name="ends_on" type="date"></div>
<select name="unit" data-isu-combobox><option value="it">Bilgi İşlem</option></select>
```
`data-isu-date-picker` and `data-isu-date-range-picker` show the ISU calendar and submit `YYYY-MM-DD`; `data-isu-combobox` upgrades a single `<select>` into a searchable combobox.

#### Data tables, dual listbox, filter toolbar & notification menu
```html
<div data-isu-tree-table data-options='{"columns":[{"key":"name","label":"Birim"}],"rows":[{"id":1,"name":"Fakülte","children":[{"id":2,"name":"Bölüm"}]}]}'></div>
<div data-isu-editable-table data-options='{"columns":[{"key":"qty","label":"Adet","editor":"number","min":1,"required":true}]}'></div>
<div data-isu-dual-listbox data-options='{"items":[{"id":1,"label":"Ada"}],"name":"members"}'></div>
<div data-isu-filter-toolbar data-options='{"filters":[{"key":"unit","label":"Birim","advanced":true}]}'></div>
<div data-isu-notification-menu data-options='{"items":[{"id":"a","title":"Yeni talep"}]}'></div>
```
Each host emits bubbling `isu:*` custom events (`isu:change`, `isu:toggle`, `isu:save`, `isu:cancel`, `isu:item`, `isu:read`, `isu:read-all`, `isu:view-all`); see [docs/agents/classes.md](docs/agents/classes.md#hierarchical-data-editing-and-filters).

#### Sidebar groups, navbar mobile menu, close and dismiss
```html
<aside class="isu-sidebar" data-isu-sidebar>…`.isu-sidebar-group` items open/close…</aside>
<button class="isu-nav-mobile-btn" data-isu-nav-toggle aria-controls="main-menu" aria-expanded="false">☰</button>
<button data-isu-close>Cancel</button>          <!-- inside a modal or drawer -->
<button data-isu-dismiss aria-label="Close">×</button>  <!-- inside an alert, banner, toast or chip -->
<div data-isu-copy-link data-url="https://example.edu"></div>
```

#### Switch
```html
<span data-isu-switch
      data-label="Enable notifications"
      data-description="Optional helper"
      data-checked="true"
      data-size="md"
      data-name="notify"></span>
```

### Imperative JavaScript API

The bundle also exposes every factory on `window.ISU` for ad-hoc use:

```html
<script>
  const drawer = ISU.createDrawer({
    title: 'Profile',
    content: '<p>Custom HTML</p>',
    side: 'right',
    size: 'md',
  });
  document.getElementById('openBtn').addEventListener('click', () => {
    ISU.openDrawer(drawer);
  });
</script>
```

Full list: `createTreeTable`, `createEditableTable`, `createDualListbox`, `createFilterToolbar`, `createNotificationMenu`, `createDrawer`, `openDrawer`, `closeDrawer`, `createModal`, `openModal`, `closeModal`, `confirmModal`, `createAccordion`, `createTabs`, `createPopover`, `attachTooltip`, `removeTooltip`, `createSwitch`, `createButton`, `createButtonGroup`, `createToggleGroup`, `createImageSlider`, `createDatePicker`, `createDateRangePicker`, `createTree`, `createDescriptionList`, `createInlineEdit`, `createSplitter`, `createDataTable`, `createNumberInput`, `createPinInput`, `createBanner`, `createCard`, `createAvatar`, `createSlider`, `createRating`, `createFileUpload`, `createCombobox`, `createSearchbar`, `createChip`, `createCopyLink`, `createSkeleton`, `createKbd`, `createStat`, `createStatCard`, `createStepIndicator`, `createTimeline`, `createTable`, `createBreadcrumb`, `createPagination`, `createNavBar`, `createSidebar`, `createSidebarShell`, `createFooter`, `createEmptyState`, `createFab`, `createLogo`, `ISUMultiSelect`, `createMultiSelect`, `ISUFilterSelect`, `createFilterSelect`, and `init` (rescan DOM).

### Storybook Examples / Snippets

- Çalıştırma: `npm run storybook`
- Statik çıktı: `npm run build-storybook`
- Storybook Docs içinde “Examples/Showcase” sayfasında canlı önizleme + kod snippet’leri (Canvas + Source) görebilirsiniz.

### Tailwind CSS v4

Load the compiled stylesheet once. For responsive variants, add the [control size reference](#control-sizes) to your Tailwind input.

### Tailwind CSS v3 preset
```javascript
// tailwind.config.js
module.exports = {
  presets: [
    require('isu-design-system/tailwind-preset.js')
  ],
  content: [
    "./src/**/*.{html,js,ts}",
    "./public/index.html"
  ]
}
```

### Tailwind CSS v3 custom preset
```javascript
// tailwind.config.js
const isuPreset = require('isu-design-system/tailwind-preset.js');

module.exports = {
  presets: [isuPreset],
  // Add your customizations
  theme: {
    extend: {
      colors: {
        brand: isuPreset.theme.extend.colors.primary
      }
    }
  }
}
```

### In JavaScript/TypeScript Applications

#### CSS Import
```javascript
// Import CSS in your main application file
import 'isu-design-system/dist/isu.css';

// For Vite applications
import isuCSS from 'isu-design-system/dist/isu.css?inline';
// or
import 'isu-design-system/dist/isu.css';
```

#### Component Usage
```javascript
// Every factory is a named export of the package entry
import { createButton, createAlert, createFooter, createTimeline } from 'isu-design-system';
// (per-file imports also work: 'isu-design-system/src/components/Feedback.js')

// Use components
const button = createButton({
  label: 'Click me',
  variant: 'primary',
  size: 'md'
});

const alert = createAlert({
  variant: 'success', // `type` still works but is deprecated
  title: 'Success!',
  description: 'Operation completed successfully.'
});

const footer = createFooter({
  logoVariant: 'blue-tr',
  universityName: 'İstinye Üniversitesi',
  contact: {
    email: 'ik@istinye.edu.tr',
    phone: '+90 (216) 577 55 55'
  },
  links: [
    { href: '#', text: 'Gizlilik Politikası' },
    { href: '#', text: 'Kullanım Koşulları' }
  ],
  copyright: '© 2025 İstinye Üniversitesi. Tüm hakları saklıdır.'
});
```

#### TypeScript
The package ships declarations generated from the factories' JSDoc
(`dist/types`), for the main entry and for per-file imports
(`isu-design-system/src/components/Modal.js`). Options, return types and
instance methods are checked:

```ts
import { createDataTable } from 'isu-design-system';

const table = createDataTable<{ id: number; name: string }>({
  columns: [{ key: 'name', label: 'Name', sortable: true }],
  rows,
  onSelectionChange: (selected) => console.log(selected.map((r) => r.name)),
});
table.setPage(2);
```

#### Language and labels (`configure`)
Built-in texts (close buttons, pagination, table and multi-select labels,
date picker, …) come from one place. Call `configure` once at startup:

```javascript
import { configure, getMessages } from 'isu-design-system';

configure({ locale: 'tr' });                         // 'tr' | 'en'
configure({ labels: { 'common.close': 'Kapat' } });  // override single texts
configure({ assetsPath: '/static/isu/logos' });      // where createLogo loads SVGs from
getMessages('en');                                   // every key and its text
```

Precedence: a factory option (e.g. `ariaLabel`) > `labels` > `locale` >
the historical default. Without `configure()` nothing changes: texts keep
their previous defaults (a mix of Turkish and English) and logos load from
`/assets/logos` (copy `src/assets/logos` there, or set `assetsPath`).

**Where to call it.** `configure()` affects components created after the call,
so call it before the library upgrades the `data-isu-*` markup:

```html
<!-- Script tag: a deferred script after isu.js -->
<script src="/static/isu/isu.js" defer></script>
<script src="/static/app.js" defer></script>  <!-- ISU.configure({ locale: 'tr' }); -->
```

```javascript
// Bundler: in the entry file, right after the imports
import { configure } from 'isu-design-system';
configure({ locale: 'tr' });
```

| How the library is loaded | Markup is upgraded | Call `configure()` |
| --- | --- | --- |
| `<script defer>`, `<script type="module">`, bundler entry | on `DOMContentLoaded`, before the app's own listeners | at the top level of a later `defer` / module script, or right after the import |
| `<script>` without `defer` | on `DOMContentLoaded` | in any script after it, inline ones included |
| after `DOMContentLoaded` (`await import()`, injected script) | in the next task | right after the `await`, or in the script's `onload` handler |

- Inline scripts cannot be deferred: with `isu.js` on `defer`, `ISU` does not
  exist yet when they run. Put the call in a deferred file or in an inline
  `<script type="module">`.
- Do not call it in a `DOMContentLoaded` listener, after an `await` (other than
  importing the library itself) or in an `async` script: the markup may already
  be upgraded, and existing components are not changed.
- To use the upgraded components at once in the same script, call `ISU.init()`
  after `configure()`; otherwise use a `DOMContentLoaded` listener. Calling
  `init` more than once is safe.

#### Pagination
```javascript
import { createPagination } from 'isu-design-system';

// Client-side: buttons, page changes reported through onPageChange
const pager = createPagination({
  current: 1,
  total: 12,
  maxVisible: 5,
  onPageChange: (page) => loadPage(page),
});
pager.setTotal(20);   // after new data arrives
pager.setPage(3);     // does not call onPageChange

// Server-rendered pages: real links
createPagination({ current: 2, total: 8, getHref: (page) => `?page=${page}` });
```

#### Vue Integration
```vue
<!-- Vue Example -->
<template>
  <div :data-theme="theme">
    <button class="isu-button isu-button-primary">
      Primary Button
    </button>
    <div class="isu-card">
      <h3 class="isu-heading-3">Card Title</h3>
      <p class="isu-body">Card content here.</p>
    </div>
  </div>
</template>

<script setup>
import 'isu-design-system/dist/isu.css';
import { ref } from 'vue';

const theme = ref('light');
</script>
```

#### Theme Switching
```html
<!-- <head>, before isu.css: applies the saved theme before the first paint -->
<script src="path/to/isu-design-system/dist/isu-theme.js"></script>

<!-- anywhere: one button switches the whole app, remembered on the next visit -->
<button type="button" class="isu-button isu-button-ghost" data-isu-theme-toggle>Koyu tema</button>
```

```javascript
import { setTheme, toggleTheme, onThemeChange } from 'isu-design-system';
setTheme('system'); // 'light' | 'dark' | 'system' (follows the OS)
```

The whole page changes in one frame: the theme API turns CSS transitions off during the switch, hover and focus transitions stay. Setting `data-theme` on `<html>` yourself skips this, so switch with the API or `data-isu-theme-*`.

Theme API details and events: [docs/agents/theming.md](docs/agents/theming.md).

## 🚧 Shared pages: 503 (maintenance), 404, 403, 500

Self-contained pages for apps built on this design system, in `dist/`:

| File | When |
|---|---|
| `503.html` | maintenance: the app is down or being rebuilt; refreshes itself every 30 seconds, also without JavaScript |
| `404.html` | the address does not exist |
| `403.html` | the user may not see the page |
| `500.html` | unexpected server error |

- **Self-contained**: fonts (Poppins, Space Grotesk), the logo and the favicon are inlined, so the pages make no network requests and render the same when the app's own assets or the internet are unreachable.
- **Language** follows the user's system language: Turkish for `tr*`, English otherwise (Turkish without JavaScript).
- **Theme** follows the saved ISU preference, falling back to the OS. Animations stop under `prefers-reduced-motion`.

Find them in an installed package at `node_modules/isu-design-system/dist/` (or resolve `isu-design-system/404.html` etc.). `maintenance.html`, the 2.8 name of `503.html`, is still built as an identical copy (deprecated, removed in a later major release). nginx and app examples: [docs/agents/pages.md](docs/agents/pages.md). Source: `src/pages/` (`page.html` template, `pages.js` content and `pages.css` standalone styles); `npm run build:pages` (part of `npm run build`) fills the template and inlines the fonts, logo and favicon.

## 🤖 Using with AI coding agents

The package ships a guide for coding agents (Claude Code, Codex, Cursor,
Copilot, Gemini) in `docs/agents/`: what to use (component catalog,
classes, `data-isu-*` attributes, factories), how (copyable markup, theming,
shared pages) and why (the design decisions behind it). It is versioned with
the package, so it always matches the code.

Install it into a consuming project with one command in the project root,
also when the app copies `isu.css` / `isu.js` instead of installing the
package:

```bash
npx isu-design-system@3 agents
```

This writes:

- `.agents/skills/isu-design-system/` — the guide as a skill (`SKILL.md` and
  its pages), stamped with the package version
- `.claude/skills/isu-design-system/SKILL.md` — a stub so Claude Code finds
  the skill
- one line in `AGENTS.md` (and in `CLAUDE.md` when it does not import
  `@AGENTS.md`) telling every agent to read the guide before UI work. An
  older `node_modules/…/docs/agents/index.md` line is replaced.

Commit these files. After upgrading the library, run the command again.
`npx isu-design-system agents --check` exits 1 when the copy no longer
matches the package (useful in CI).

`npm test` fails when an export is missing from the guide's catalog.

## 🧪 Tests, build & Storybook (summary)

- **Build**: `npm run build`
- **Tests**: `npm test -- --run`
- **Storybook**: `npm run storybook` / `npm run build-storybook`

## 🎨 Available Components

The complete list of JavaScript factories, with their modules and instance
methods, is in [`docs/agents/vanilla.md`](docs/agents/vanilla.md); option
types are in `dist/types/components/<Module>.d.ts`. Since 3.0.0 every
factory is exported from the main entry, including `createMenu`,
`createIconButton`, the form factories (`createInput`, `createTextarea`,
`createSelect`, `createCheckbox`, `createRadio`, `createFormGroup`), the
feedback factories (`createAlert`, `createBadge`, `createSpinner`,
`createProgressBar`, `createToast`, `createLoadingOverlay`) and the
typography factories (`createHeading`, `createParagraph`, `createLink`,
`createQuote`, `createCaption`, `createTextBlock`).

### Toast manager

Use the shared queue for application notifications. The settings below are the defaults.

```js
ISU.configure({ toast: { position: 'bottom-right', maxVisible: 3, duration: 5000, deduplicate: true } });
ISU.toast.success('Changes saved.');
ISU.toast.info('New version available.', { title: 'Update' });
ISU.toast.warning('Your session will expire soon.');
const dismiss = ISU.toast.error('Connection lost.', { duration: 0 });
// On reconnect
dismiss();
// On logout
ISU.toast.clear();
```

ES modules can import `toast` directly. Choose `top-left`, `top-right`, `bottom-left` or
`bottom-right` at startup. Messages wait in arrival order. Their timer starts when
visible and pauses on hover or keyboard focus. A duration of zero keeps the
notification until dismissed. Matching variant, title and message share a single
dismiss function while visible or waiting. Clearing the queue leaves standalone
`createToast()` items untouched.

### Layout Components
- `.isu-container` - Responsive container with max-width
- `.isu-grid`, `.isu-grid-2`, `.isu-grid-3`, `.isu-grid-4` - Responsive grid systems
- `.isu-form-grid` with `.isu-form-grid-2`, `-3` or `-4` uses the same responsive columns with shrinkable field wrappers.
- `.isu-width-xs`, `-sm`, `-md`, `-lg`, `-xl`, `-full` cap a block at 15rem, 20rem, 24rem, 30rem, 32rem or 100%. See [responsive forms](docs/agents/classes.md#responsive-forms).
- `.isu-flex`, `.isu-flex-between`, `.isu-flex-center` - Flexbox utilities
- `.isu-card`, `.isu-card-hover` - Card components with optional hover effects
- `.isu-card.hover-lift` - Card with lift animation on hover
- `.isu-card.stat-card` - Statistic card variant for displaying metrics
- `.isu-card-header` - Card header section
- `.isu-stat-icon`, `.isu-stat-content`, `.isu-stat-label`, `.isu-stat-value` - Stat card internal components
- `.isu-view-container` - View container with fade-in animation
- `.isu-view-container-active` - Active state for view container
- `.isu-app-wrapper` - App wrapper for sticky footer layout
- `.isu-layout-shell`, `.isu-layout-sidebar`, `.isu-layout-main`, `.isu-layout-content` - Hybrid desktop/mobile app shell for sidebar layouts
- `.isu-layout-mobile-bar`, `.isu-sidebar-mobile-trigger` - Mobile top bar with drawer trigger
- `.isu-section`, `.isu-section-sm`, `.isu-section-lg` - Section spacing utilities
- `.isu-footer` - Footer component with responsive grid layout
  - `.isu-footer-content`, `.isu-footer-brand`, `.isu-footer-logo`, `.isu-footer-university` - Footer header and branding parts
  - `.isu-footer-contact`, `.isu-footer-links`, `.isu-footer-bottom` - Footer body and bottom strip parts

### Typography Components
- `.isu-heading-1` through `.isu-heading-6` - Hierarchical heading styles
- `.isu-body`, `.isu-body-sm`, `.isu-body-lg` - Body text variants
- `.isu-lead` - Lead paragraph styling
- `.isu-caption`, `.isu-caption-sm` - Caption text styles
- `.isu-link`, `.isu-link-subtle` - Link styling variants
- `.isu-quote`, `.isu-quote-author` - Blockquote components

### Form Components
- `createDateRangePicker` / `data-isu-date-range-picker` - [Inclusive date range](docs/agents/classes.md#date-range-picker) with two ISO form values and optional shortcuts
- `.isu-date-picker` - Date picker input with popover calendar (combobox pattern, TR locale by default)
  - `.isu-date-picker-input-wrap`, `.isu-date-picker-input`, `.isu-date-picker-trigger` - Input field parts
  - `.isu-date-picker-popover` - Calendar dialog
  - `.isu-date-picker-header`, `.isu-date-picker-month-year`, `.isu-date-picker-prev`, `.isu-date-picker-next` - Month navigation
  - `.isu-date-picker-weekdays`, `.isu-date-picker-weekday` - Weekday header row
  - `.isu-date-picker-grid`, `.isu-date-picker-row`, `.isu-date-picker-day` - Day grid
  - `.isu-date-picker-day-today`, `.isu-date-picker-day-selected`, `.isu-date-picker-day-outside`, `.isu-date-picker-day-disabled` - Day state modifiers
  - `.isu-date-picker-footer`, `.isu-date-picker-today-btn`, `.isu-date-picker-clear-btn` - Footer actions
  - Arrow keys / PageUp-Down (month) / Shift+PageUp-Down (year) / Home-End / Enter / Esc — keyboard navigation
- `.isu-number-input` - Numeric input with `−` / `+` stepper buttons
  - `.isu-number-input-field` - The text input in the middle
  - `.isu-number-input-btn`, `.isu-number-input-decrement`, `.isu-number-input-increment` - Stepper buttons
  - `.isu-number-input-sm`, `.isu-number-input-lg` - Size variants
  - `.isu-number-input-disabled` - Disabled state
  - Default field width is 4rem; pass `width: '12rem'` (or any CSS length / number-as-px) to the factory for wider values like tuition or balances
  - Arrow keys (step), PageUp/Down (×10), Home/End (min/max) — keyboard nav
- `.isu-pin-input` - N-box OTP / verification code input (auto-advance, paste-distribute, backspace-back)
  - `.isu-pin-input-box` - Each digit cell
  - `.isu-pin-input-sm`, `.isu-pin-input-lg` - Size variants
- `.isu-input` - Styled input fields with focus states
- `.isu-textarea` - Multi-line text input
- `.isu-select` - Styled dropdown select
- `createCombobox` / `<select data-isu-combobox>` - Searchable single select with local or asynchronous options. See [examples](docs/agents/vanilla.md#combobox).
- `.isu-multi-select` - Checkbox popover multi-select / filter (`ISUMultiSelect`, `ISUFilterSelect`)
  - `.isu-multi-select-trigger`, `.isu-multi-select-summary`, `.isu-multi-select-panel` - Trigger and popover
  - `.isu-multi-select-options`, `.isu-multi-select-option`, `.isu-multi-select-actions` - List and footer
  - `.isu-multi-select.is-open`, `.isu-multi-select.is-error`, `.isu-multi-select.is-disabled` - States
  - Native `<select multiple>` sync, select-all checkbox, clear action, Escape / outside click, dark mode
- `.isu-checkbox`, `.isu-radio` - Form control inputs
- `.isu-btn-primary`, `.isu-btn-secondary`, `.isu-btn-ghost`, `.isu-btn-outline` - Button variants
- `.isu-form-group`, `.isu-form-label`, `.isu-form-help`, `.isu-form-error` - Form layout utilities
- `.isu-switch` - Toggle switch
  - `.isu-switch-input`, `.isu-switch-track`, `.isu-switch-thumb`, `.isu-switch-label`, `.isu-switch-description` - Switch internal parts
  - `.isu-switch-sm/lg` - Size variants (default md)
- `.isu-searchbar` - Search input with leading icon and clear button
  - `.isu-searchbar-sm/lg` - Size variants (default md)
  - `.isu-searchbar-icon`, `.isu-searchbar-input`, `.isu-searchbar-clear` - Searchbar internal parts
  - `.has-value` - State class that reveals the clear button
- `.isu-slider` - Styled native range input
  - `.isu-slider-sm/lg` - Size variants (default md)
  - `.isu-slider-group`, `.isu-slider-header`, `.isu-slider-label`, `.isu-slider-value` - Slider wrapper parts
  - `--isu-slider-progress` - CSS variable for percent fill on the track

### Navigation Components
- `.isu-nav`, `.isu-nav-container` - Navigation bar structure
- `.isu-nav-link` - Navigation link with active state and hover effects
- `.isu-nav-mobile-link` - Navigation links
- `.isu-breadcrumb`, `.isu-breadcrumb-link` - Breadcrumb navigation
- `.isu-pagination` - Pagination controls (`createPagination`: buttons with `onPageChange`, or links with `getHref`; `aria-current` on the current page)
- `.isu-sidebar`, `.isu-sidebar-header`, `.isu-sidebar-section`, `.isu-sidebar-group`, `.isu-sidebar-link` - Sidebar structure with nested groups
- `.isu-sidebar-badge`, `.isu-sidebar-divider`, `.isu-sidebar-footer` - Sidebar utility parts

### Tag, Chip, Code Block and Hero
- `.isu-tag` - Label in a user-picked color: `.isu-tag-gray/blue/green/yellow/orange/red/purple`
- `.isu-chip`, `.isu-chip-remove` - Selectable (`aria-pressed`) or removable pill (`createChip`, `data-isu-chip`)
- `.isu-code-block` - Monospace block that scrolls sideways
- `.isu-hero`, `.isu-hero-image` - Readable text over a photo

### Feedback Components
- `.isu-banner` - Page-level alert strip (full-width). **Alert is inline (card içi), Toast is transient (kayıp), Banner is global and persistent.**
  - `.isu-banner-info`, `.isu-banner-success`, `.isu-banner-warning`, `.isu-banner-error` - Variant colors (left-border accent)
  - `.isu-banner-icon`, `.isu-banner-content`, `.isu-banner-title`, `.isu-banner-description` - Internal parts
  - `.isu-banner-action`, `.isu-banner-action-btn` - Optional action button slot
  - `.isu-banner-close` - Dismiss button (rendered when `dismissible: true`)
  - `.isu-banner-sticky` - Stick to top of scroll container (page-level pinned)
- `.isu-alert-success/error/warning/info` - Alert message variants
- `.isu-badge-primary/secondary/success/warning/error` - Status badges
- `.isu-status-badge` - Status badge with variants (in-progress, pending, hr, completed, rejected)
- `.isu-spinner-sm/md/lg` - Loading spinner sizes
- `.isu-progress`, `.isu-progress-bar` - Progress indicators
- `.isu-toast` - Toast notification component with success/error/info/warning variants
- `.isu-toast-hidden` - Hidden state for toast notifications

### Process Components
- `.isu-timeline` - Timeline component for process tracking
  - `.isu-timeline-item.completed/active/pending` - Timeline item states
  - `.isu-timeline-marker` - Timeline marker indicator
  - `.isu-timeline-content`, `.isu-timeline-title`, `.isu-timeline-date`, `.isu-timeline-person`, `.isu-timeline-note` - Timeline content elements
- `.isu-step-indicator` - Multi-step form indicator
  - `.isu-step.completed/active/pending` - Step states
  - `.isu-step-circle` - Step number circle
  - `.isu-step-label` - Step label text
- `.isu-form-step` - Form step component with active/completed states

### Hierarchical and editable tables

```js
const budget = ISU.createTreeTable({
  columns: [{ key: 'name', label: 'Birim' }, { key: 'total', label: 'Bütçe', align: 'right' }],
  rows: [{ id: 'it', name: 'Bilgi İşlem', total: 500, children: [{ id: 'net', name: 'Ağ', total: 500 }] }],
  defaultExpanded: ['it'], showFolderIcons: true,
});
const lines = ISU.createEditableTable({
  columns: [
    { key: 'name', label: 'Ürün', editor: 'text', required: true },
    { key: 'qty', label: 'Adet', editor: 'number', min: 1, required: true },
    { key: 'date', label: 'Tarih', editor: 'date' },
    { key: 'unit', label: 'Birim', editor: 'select', options: [{ value: 'box', label: 'Kutu' }] },
    { key: 'cost', label: 'Tutar', render: row => Number(row.qty || 0) * 25 },
  ],
  rows: [], newRow: () => ({ qty: 1 }), onSave: rows => storeDraft(rows),
});
```

TreeTable uses unique row IDs and nested children (override `rowKey` and
`childrenKey`). Use `toggle(id)`, `expandAll()`, `collapseAll()` and
`getExpanded()`. Arrow keys, Home and End navigate visible rows from a
disclosure button. Enter or Space toggles it. Cell renderers return text,
numbers or live Elements. Keep totals and formatting in application code.

With `showFolderIcons: true`, TreeTable accepts `folderIcon(row, { expanded })`
for a fresh SVG on each branch state change. See the Custom Folder Icons story.

EditableTable edits flat rows locally. Use `addRow(row)`, `removeRow(index)`,
`getRows()`, `save()` and `cancel()`. Tab follows native controls. Enter advances
from input fields and Escape restores the value on focus. Columns without
an editor are read-only. Use native constraints and optional
`validate(value, row)` returning true or an error message. `onChange(rows)`
reports drafts. Save validates all pages and updates the snapshot on success.
A false result or rejected Promise preserves edits. Use `await table.saveAsync()`
for async handlers. Cancel restores the snapshot and calls `onCancel()`.

Use `editMode: 'cell'` for click-to-edit, grid navigation and change tracking.
See [EditableTable for vanilla JS and React + TypeScript](docs/EditableTable.md)
for sorting, paging, decimal strings, refresh conflicts and lifecycle examples.

In 3.6.0, text editors accept `maxLength` and tables accept `savedMessage(count)`.
The [template integration guide](docs/agents/vanilla.md#template-integration)
covers these options, TreeTable label and icon actions, DataTable context menus
and FileUpload validation before the file count limit.

### Transferring records with DualListbox

```js
const team = ISU.createDualListbox({
  items: [{ id: 1, label: 'Ada', description: 'Bilgi İşlem' }],
  value: [], name: 'members', onChange: ids => updateTeam(ids),
});
```

Use stable IDs with `getValue()` and `setValue(value)`. Named fields submit
one value per selected ID.
DualListbox transfers checked records or all enabled results in the current
search. The two searches are independent. Disabled records stay on their side.
Use `setSourceFilter(predicate)` to narrow candidates while preserving target
checks. Pass `null` to reset the filter. Both `clearSearch(side)` and
`focusSearch(side)` accept `'source'` or `'target'`.

Use `getSearch(side)` and `setSearch(side, text)` to manage queries without
dispatching events. Replace candidates with `setSourceItems(items)`. Filtering
preserves pending checks and transfers affect visible enabled records only.

### FilterToolbar and NotificationMenu

```js
const toolbar = ISU.createFilterToolbar({
  search: { placeholder: 'Talep ara' },
  filters: [
    { key: 'state', label: 'Durum', type: 'select', options: statuses },
    { key: 'from', label: 'Başlangıç', type: 'date', advanced: true },
  ],
  actions: [exportButton],
  onChange: values => queryRequests(values),
});
const notifications = ISU.createNotificationMenu({
  items: [{ id: 'a', title: 'Yeni talep', time: '10:00', read: false }],
  onReadChange: (item, read) => updateRead(item.id, read),
  onMarkAllRead: () => markAllRead(), onViewAll: () => showInbox(),
  onItemClick: item => showDetails(item.id),
});
```

FilterToolbar accepts existing native input/select elements through
`control`. Read `getValues()`, replace criteria with `setValues(values)`, or call
`clear()`. Search uses
`query` unless configured with another key. Keep table view options separate.
Pass `{ notify: false }` to `setValues(values, options)` or `clear(options)`
to restore filters without triggering an application query.
Use a field's `formatValue` for display and return false from `beforeClose(values)`
to keep the advanced panel open. Supply `viewAllHref` on NotificationMenu for
a native link to the inbox. Keep `onViewAll` alone for a callback button.
NotificationMenu exposes `getUnreadCount()`, `setItems(items)`,
`setLoading(busy)`, `markAllRead()` and the Popover methods. Fetching,
navigation and persistence belong to the application. See the
[declarative hosts and events](docs/agents/classes.md#hierarchical-data-editing-and-filters).

### Tables, selection and row actions

`createTable` still returns a native table. Wrap it in `isu-table-scroll` for
horizontal scrolling. It accepts `density: 'compact'`, `striped`, `bordered`,
`stickyHeader`, an `align` array, zero-based `selectedRows`, `emptyText` and
`loading`. DataTable keeps its existing scroll wrapper. Give the container a
bounded height for a sticky header.

```js
const table = ISU.createDataTable({
  columns: [
    { key: 'name', label: 'Birim', sortable: true },
    { key: 'total', label: 'Toplam', align: 'right' },
    { key: 'actions', label: 'İşlemler', render: row => ISU.createMenu({
      trigger: 'İşlemler', items: [{ label: 'İncele', onClick: () => inspect(row) }],
    }) },
  ],
  rows, rowKey: 'id', selectable: 'multiple', searchable: true,
  density: 'compact', striped: true, bordered: true, stickyHeader: true,
});
table.setColumnVisibility('total', false);
table.setLoading(false);
```

Use `hidden: true` on a column to hide it initially and `getVisibleColumns()`
to read visible keys. Visibility keeps the last column, sorting, widths,
selection and page intact. Search still covers hidden columns. Select all
affects all filtered pages and keeps unrelated selections. Use stable row IDs.
Set `loading: true` or call `setLoading(true)` to show a skeleton.

Menu options with `selected: true` or `selected: false` form a radio group.
Ordinary actions omit the property. Menu and Popover manage clipping, scrolling
and viewport edges. Closed menus need no extra hiding class.

### Bulk actions and activity history

- **Table → Data Table → Bulk Actions** shows how to use `onSelectionChange`
  for a live count and `getSelectedRows()` for an action across pages. Use a
  stable `rowKey`. After a successful action, call `clearSelection()`, refresh
  the toolbar explicitly and return focus to the selection checkbox. The
  example updates local rows. Applications own authorization and persistence.
- **Timeline → Activity Feed** combines a Card, a toggle Chip and a Timeline.
  Filter the events in the application and replace only the timeline to keep
  keyboard focus on the chip. Pass a local display date and an ISO `dateTime`.
  The screen reader prefix for `person` uses the `timeline.actor` label.

### Drawer forms

```js
const drawer = ISU.createDrawer({
  title: 'Personel kaydı', content: () => buildForm(),
  formActions: { submitLabel: 'Kaydet', cancelLabel: 'Vazgeç' },
});
ISU.openDrawer(drawer);
```

The content callback returns an Element once per factory call. With exactly
one form, `formActions: true` moves its single submit control into the footer
or creates one if absent. Multiple submit controls stay in the form. An explicit
footer takes precedence. Handle the native submit event and close on success.
Side drawers fill the viewport below 40rem.

### Data Display Components
- `.isu-table` - Styled data table with hover effects (simple, used by `createTable`)
  - `.isu-table thead`, `.isu-table tbody` - Table sections
  - `.isu-table th`, `.isu-table td` - Table cells
- `.isu-data-table` - Advanced table with sort / search / pagination / selection (used by `createDataTable`). **Coexists with `.isu-table`** — existing projects using `createTable` are not affected.
  - `.isu-data-table-toolbar` - Top bar (hosts search input)
  - `.isu-data-table-scroll`, `.isu-data-table-table` - Scroll container + styled `<table>`
  - `.isu-data-table-sticky` - Sticky header modifier on the table
  - `.isu-data-table-compact` - Compact density modifier on the root
  - `.isu-data-table-resizable` - Resizable columns modifier (applied to the `<table>`; switches to `table-layout: fixed` and enables ellipsis on cells)
  - `.isu-data-table-th-resizable`, `.isu-data-table-resize-handle`, `.isu-data-table-resizing` - Drag handle on each resizable header + body state during active drag
  - `.isu-data-table-sort`, `.isu-data-table-sort-asc`, `.isu-data-table-sort-desc`, `.isu-data-table-sort-icon` - Sortable header button + state
  - `.isu-data-table-row-selected` - Selected row state
  - `.isu-data-table-checkbox-col` - Checkbox column width
  - `.isu-data-table-align-center`, `.isu-data-table-align-right` - Cell alignment
  - `.isu-data-table-empty` - Empty state host (embeds `createEmptyState`)
  - `.isu-data-table-footer`, `.isu-data-table-summary`, `.isu-data-table-page-controls`, `.isu-data-table-page-btn`, `.isu-data-table-page-size` - Pagination footer parts
- `.isu-score-display` - Score/metric display with gradient background
  - `.isu-score-value` - Large score value
  - `.isu-score-label` - Score label
  - `.isu-score-max` - Maximum value indicator
- `.isu-requirement-check` - Requirement validation display
  - `.isu-requirement-check.met` - Met requirement (green)
  - `.isu-requirement-check.not-met` - Unmet requirement (red)
  - `.isu-requirement-icon` - Check/cross icon
  - `.isu-requirement-text` - Requirement text

### File Upload Component

```js
const upload = ISU.createFileUpload({
  name: 'files', multiple: true, accept: '.pdf,image/*',
  maxSize: 5 * 1024 * 1024, maxFiles: 3, hint: 'PDF veya resim, en fazla 5 MB',
  onFilesChange(files) { updateAttachments(files); },
  onError({ file, message }) { showError(file.name, message); },
});
```

Selection and drop use the same checks. The optional limits are per file in
bytes and per list in count. The default hint is informational. The application
uploads files and validates them on the server. Use the same File reference
from `getFiles()` with `setProgress(file, percent)`, `setError(file, message)`
and `removeFile(file)`. Use `clear()` for the list. `onRemove(file)` reports
individual removals. The original `onFileSelect` receives the first accepted
file per selection. Set `disabled` to disable the picker and removal controls.
Native submission of dropped or accumulated files requires DataTransfer support.


- `.isu-file-upload` - File upload container
  - `.isu-file-upload-area` - Drag & drop upload area
  - `.isu-file-upload.dragover` - Drag over state
  - `.isu-file-upload-icon` - Upload icon
  - `.isu-file-upload-text` - Upload text
  - `.isu-file-upload-hint` - Helper text

### Organization Tree Component

```js
const tree = ISU.createTree({
  items, checkboxes: true, cascade: true, defaultSelected: ['eng'],
  onSelectionChange(ids) { updateUnits(ids); },
});
const search = ISU.createSearchbar({
  onInput: tree.setSearch, onClear: () => tree.setSearch(''),
});
```

Mount search and tree as siblings. `setSearch('')` restores the previous
expansion. Use `expandAll()` and `collapseAll()` for bulk actions. Single
selection keeps `getSelected()`. Use `selectionMode: 'multiple'` for independent
choices or `checkboxes: true` for multiple selection with visible checks.
`cascade` includes descendants even when filtered and displays partially
selected parents. `getSelectedIds()` returns fully selected IDs in tree order.
Use arrows to navigate and Space to toggle selection.


- `.isu-tree` - Tree root (`<ul role="tree">`, recursive nesting via `.isu-tree-children`)
- `.isu-tree-item` - Tree item container (`<li role="treeitem">`)
- `.isu-tree-row` - Clickable row containing toggle, icon, label, badge
- `.isu-tree-row-selected` - Selected state modifier
- `.isu-tree-toggle` - Expand/collapse chevron button
- `.isu-tree-toggle-expanded` - Expanded state (rotates 90°)
- `.isu-tree-toggle-empty` - Spacer for leaf nodes (keeps label alignment)
- `.isu-tree-icon` - Optional icon slot
- `.isu-tree-label` - Item label
- `.isu-tree-badge` - Trailing badge (count, status)
- `.isu-tree-children` - Children container (recursive `<ul role="group">`)
- `.isu-tree-children-show` - Reveals children
- Arrow keys / Home / End / Enter / Space — full ARIA tree keyboard navigation

### Description List
- `.isu-description-list` - Semantic `<dl>` for label-value pairs (profiles, order summaries, specs)
  - `.isu-description-list-item` - Each `<dt>/<dd>` pair wrapper
  - `.isu-description-list-label`, `.isu-description-list-value` - Label and value parts
  - `.isu-description-list-hint` - Optional helper text under value
  - `.isu-description-list-stacked` - Stacked layout (label above value)
  - `.isu-description-list-sm`, `.isu-description-list-lg` - Size variants

### Inline Edit
- `.isu-inline-edit` - Click-to-edit text field
  - `.isu-inline-edit-display` - Display mode (text + edit icon)
  - `.isu-inline-edit-value`, `.isu-inline-edit-placeholder` - Value or placeholder text
  - `.isu-inline-edit-icon` - Edit affordance icon (reveals on hover/focus)
  - `.isu-inline-edit-input`, `.isu-inline-edit-textarea` - Edit mode field
  - `.isu-inline-edit-disabled` - Disabled state
  - Enter commits / Esc cancels / Ctrl+Enter commits in textarea

### Splitter
- `.isu-splitter` - Drag-resizable two-panel container
  - `.isu-splitter-horizontal`, `.isu-splitter-vertical` - Orientation variants
  - `.isu-splitter-panel` - Each panel
  - `.isu-splitter-handle` - Drag divider (`role="separator"`)
  - `.isu-splitter-handle-dragging` - Active drag state
  - Arrow keys (Shift = 5%), Home/End — keyboard resize

### Overlay Components
- `.isu-modal`, `.isu-modal-backdrop`, `.isu-modal-dialog` - Dialog overlay
  - `.isu-modal-sm/md/lg/xl/full` - Size variants
  - `.isu-modal-header`, `.isu-modal-title`, `.isu-modal-description`, `.isu-modal-body`, `.isu-modal-footer`, `.isu-modal-close` - Modal internal parts
  - `.is-open`, `body.isu-no-scroll` - Open state plus scroll-lock on body
- `.isu-drawer-root`, `.isu-drawer`, `.isu-drawer-backdrop` - Side panel overlay
  - `.isu-drawer-left/right/top/bottom` - Side placement variants
  - `.isu-drawer-sm/md/lg/xl` - Size variants
  - `.isu-drawer-header`, `.isu-drawer-title`, `.isu-drawer-body`, `.isu-drawer-footer`, `.isu-drawer-close` - Drawer internal parts
- `[data-tooltip="text"]` - CSS-only tooltip (no JS required)
  - `[data-tooltip-placement="top|right|bottom|left"]` - Placement attribute
  - `:hover`, `:focus-visible`, `.is-open` - Trigger states

### Stat Components
- `.isu-stat` - Key metric display (label + value + trend + description)
  - `.isu-stat-header`, `.isu-stat-icon`, `.isu-stat-label`, `.isu-stat-value`, `.isu-stat-value-unit`, `.isu-stat-description`, `.isu-stat-footer` - Stat internal parts
  - `.isu-stat-trend`, `.isu-stat-trend-up/down/neutral` - Trend indicator with direction variants
  - `.isu-stat-sm/md/lg/xl` - Size variants
- `.isu-stat-card` - Stat wrapped in a card (border + padding)
  - `.isu-stat-card-hover` - Lift on hover modifier
  - `.isu-stat-card-accent` - Top-border accent modifier
  - `.isu-stat-card-success/warning/error/info` - Accent color variants
- `.isu-stat-group` - Responsive grid layout (auto-fit, min 14rem)

### Layout & Navigation Extended
- `.isu-accordion` - Collapsible content sections
  - `.isu-accordion-item`, `.isu-accordion-trigger`, `.isu-accordion-content`, `.isu-accordion-body` - Accordion item parts
  - `.isu-accordion-icon` - Chevron icon (rotates via `aria-expanded="true"`)
  - `.isu-accordion-ghost` - Borderless variant
  - `[data-state="open|closed"]` - Open/closed state attribute on content
  - Arrow keys, Home, End - Keyboard navigation between triggers
- `.isu-tabs` - Tabbed interface
  - `.isu-tabs-list`, `.isu-tabs-trigger`, `.isu-tabs-panels`, `.isu-tabs-panel` - Tabs internal parts
  - `.isu-tabs-vertical` - Vertical orientation (default horizontal)
  - `.isu-tabs-pills` - Pills style variant
  - `.isu-tabs-sm/lg` - Size variants (default md)
  - `[aria-selected="true"]` - Active trigger state (active indicator via `::after`)
  - Arrow keys, Home, End, Enter/Space - Keyboard navigation
- `.isu-menu-root` - Dropdown action menu
  - `.isu-menu`, `.isu-menu-item`, `.isu-menu-divider`, `.isu-menu-label` - Menu internal parts
  - `.isu-menu-item-icon`, `.isu-menu-item-label`, `.isu-menu-item-shortcut` - Menu item inner parts
  - `.isu-menu-item-danger` - Danger / destructive item variant
  - `.isu-menu-bottom-start/bottom-end/top-start/top-end` - Placement variants
  - `.is-open` - Toggles visibility and open animation
  - Arrow keys, Home, End, Escape, Tab - Keyboard navigation (Tab closes)

### Display & Feedback Components
- `.isu-avatar` - User avatar (initials, image, icon)
  - `.isu-avatar-xs/sm/md/lg/xl/2xl` - Size variants
  - `.isu-avatar-rounded`, `.isu-avatar-square` - Shape variants (default circle)
  - `.isu-avatar-primary/secondary/success/warning/error/info` - Color variants
  - `.isu-avatar-status`, `.isu-avatar-status-online/offline/busy/away` - Status badge with state variants
  - `.isu-avatar-group` - Overlapping cluster with `+N` overflow
- `.isu-skeleton` - Loading placeholder with shimmer animation
  - `.isu-skeleton-text`, `.isu-skeleton-heading`, `.isu-skeleton-circle`, `.isu-skeleton-rect`, `.isu-skeleton-button` - Shape variants
  - `.isu-skeleton-text-sm/lg` - Text skeleton sizes
  - `prefers-reduced-motion` - Honored for users who prefer reduced motion
- `.isu-empty-state` - Empty state with icon + title + description + actions
  - `.isu-empty-state-sm` - Small size variant (default medium)
  - `.isu-empty-state-icon`, `.isu-empty-state-title`, `.isu-empty-state-description`, `.isu-empty-state-actions` - Empty state internal parts
- `.isu-kbd` - Keyboard shortcut display
  - `.isu-kbd-sm/lg` - Size variants
  - `.isu-kbd-group`, `.isu-kbd-plus` - Multi-key combo group and separator
- `.isu-rating` - Star rating (readonly or interactive, half-star precision)
  - `.isu-rating-sm/lg` - Size variants
  - `.isu-rating-readonly` - Read-only state
  - `[data-fill="empty|half|full"]` - Per-star fill state
  - Arrow keys, Home, End - Keyboard controls (arrow keys adjust, Home/End set min/max)

### Additional Components
- `.isu-icon-placeholder` - Icon placeholder component
- `.isu-lang-btn` - Language selector button with active state
- `.isu-image-slider` - Image carousel for rotating through slides. **Distinct from the form-input `.isu-slider-*` namespace** — `Slider` is a range input, `ImageSlider` is a carousel.
  - `.isu-image-slider-viewport`, `.isu-image-slider-track`, `.isu-image-slider-slide` - Internal layout parts
  - `.isu-image-slider-image`, `.isu-image-slider-caption` - Slide content
  - `.isu-image-slider-prev`, `.isu-image-slider-next` - Navigation arrows
  - `.isu-image-slider-indicators`, `.isu-image-slider-dot`, `.isu-image-slider-dot-active` - Dot indicators
  - `.isu-image-slider-no-motion` - Set automatically when `prefers-reduced-motion: reduce`
  - Arrow keys, Home, End - Keyboard navigation; autoplay pauses on hover/focus/hidden tab

### Button System
- `.isu-button` - Base button component
- `.isu-button-sm/md/lg/xl` - Size variants
- `.isu-button-primary/secondary/ghost/outline/success/warning/error` - Color variants
- `.isu-button-loading` - Loading state (shows inline spinner, blocks pointer events)
- `.isu-button-group`, `.isu-button-group-vertical` - Button grouping utility
- `.isu-toggle-group` - Segmented control (radio semantics, single/multiple modes). **Use Tabs for switching panels, ToggleGroup for storing a value.**
  - `.isu-toggle-group-vertical` - Vertical orientation
  - `.isu-toggle-group-item` - Each toggle button (composes with `.isu-button`)
  - `[aria-checked="true"]` / `[aria-pressed="true"]` - Selected state (single / multiple mode)
- `.isu-icon-button` - Icon-only button
  - `.isu-icon-button-sm/md/lg` - Size variants
  - `.isu-icon-button-primary/outline/ghost/danger` - Color variants (`createIconButton({ variant: 'error' })` maps to `danger`; the `danger` option is deprecated)
  - `.isu-icon-button-circle` - Circular shape modifier
  - `.active` - Active / pressed state
- `.isu-fab` - Floating Action Button
  - `.isu-fab-sm/md/lg` - Size variants
  - `.isu-fab-secondary/success/error` - Color variants
  - `.isu-fab-extended` - Pill shape with label
  - `.isu-fab-fixed` - Fixed position at bottom-right

### Utility Classes
- `.isu-sr-only` - Screen reader only content
- `.isu-focus-ring` - Accessible focus indicators (WCAG2 AA compliant)
- `.isu-skip-link` - Skip to main content link (WCAG2 AA)
- `.isu-focus-visible` - Visible focus indicators for all interactive elements
- `.isu-scroll` - Custom scrollbar styling
- `.isu-text-truncate`, `.isu-text-multiline` - Text truncation utilities
- `.isu-aspect-*` - Aspect ratio utilities
- `.isu-animate-fade-in`, `.isu-animate-slide-up`, etc. - Animation utilities
- `prefers-reduced-motion` - Reduced motion support via media query (WCAG2 AA)

## 🛠️ Development

Use Node.js 24 for development and CI.

```bash
# Install locked dependencies
npm ci

# Build design tokens from JSON
npm run tokens

# Development mode with CSS watch
npm run dev

# Build CSS for production
npm run build

# Run Storybook development server
npm run storybook

# Build Storybook for deployment
npm run build-storybook
```

## 🎯 Design Tokens

Design tokens are managed via [Style Dictionary](https://styledictionary.com/) and stored in `tokens/` directory.

### Control sizes

In Storybook, open **Forms → Control Sizes → Toolbar** to compare sizes or **Responsive Controls** to try grouped controls. Sizes below assume a 16px root font.

| Size | Height | Font / line | Inline padding | Icon | Gap | Radius |
| --- | --- | --- | --- | --- | --- | --- |
| xs | 28 | 12 / 16 | 8 | 14 | 4 | 6 |
| sm | 36 | 14 / 20 | 12 | 16 | 6 | 6 |
| md (default) | 44 | 14 / 20 | 16 | 20 | 8 | 8 |
| lg | 52 | 16 / 24 | 20 | 24 | 8 | 8 |
| xl | 60 | 18 / 28 | 24 | 28 | 12 | 10 |

```js
const size = 'sm';
toolbar.append(ISU.createSearchbar({ size }), ISU.createButton({ label: 'Ara', size }));
```

| Component | How to size it |
| --- | --- |
| Input, Select, Textarea, Button, IconButton, Searchbar, NumberInput, PinInput, CopyLink, ToggleGroup, Combobox, MultiSelect, FilterSelect, DatePicker, DateRangePicker | Pass `size` to the factory. The default is `md`. Textareas and native list boxes keep their row count. |
| Pagination | Pass `size` or add a class to the nav. Defaults to `sm` and wraps on narrow screens. |
| FilterToolbar, EditableTable, DualListbox | Add one base class to the factory root or declarative host. Fields and action buttons follow it, including newly rendered controls. |
| DataTable | Add one base class to the root for paging buttons and the page-size select. Use `density` separately for rows. |

In HTML, use `<input class="isu-input isu-control-sm">`. Existing modifiers such as `isu-button-sm` use the same tokens. Omitting the root class preserves the original sizes of grouped controls. Modal and Drawer sizes apply to their panels. Badges, avatars, switches and floating actions retain their own scales.

For Tailwind v4, load the compiled ISU stylesheet once and reference the size utilities in the application's Tailwind input. Keep the base size on the component and use a literal responsive class so Tailwind can detect it.

```css
@reference "isu-design-system/control-sizes.css";
```

```js
const pager = ISU.createPagination({ size: 'md', total: 12 });
pager.classList.add('lg:pointer-fine:isu-control-xs');
```

See the [Vanilla JS and TypeScript examples](docs/agents/vanilla.md#sizing-grouped-controls) and [Tailwind setup](docs/agents/theming.md#tailwind-v4-control-sizes).

**Migration:** The default button height increases from 36px to 44px. Use `sm` to keep 36px or `xs` for the previous 28px small button. The default text input decreases from 52px to 44px. Use `lg` for 52px. Load matching JS and CSS bundles.

Run `npm run test:sizes` to build the bundles and measure controls in light and dark themes with headless Chrome. The same command checks integration stories at five viewport widths in Turkish and English in both themes. Set `CHROME_BIN` to use a different Chrome or Chromium executable.

### Token Sources
- `tokens/colors.json` - Color palette definitions
- `tokens/theme-light.json` and `tokens/theme-dark.json` - App and standalone page values. Run `npm run tokens` to regenerate CSS and Tailwind preset colors.
- Auto-generated CSS variables in `src/css/generated/tokens.css`

### Colors
- **Primary**: `var(--color-primary)` → `#007fff`
- **Primary Dark**: `var(--color-primary-dark)` → `#003eff`
- **Neutral**: `var(--color-neutral)` → `#ededed`
- **Neutral Dark**: `var(--color-neutral-dark)` → `#1a1a1a`
- **Primary Text**: `var(--isu-primary-text)` → `#0066cc`, 80% `--isu-primary` + 20% black (dark theme: `--isu-primary`) - Links and other primary-colored text
- **Primary Solid**: `var(--isu-primary-solid)` → `#006ee6` (dark theme: `#2563eb`) - Primary fill under white text or icons
- **Primary Solid Hover**: `var(--isu-primary-solid-hover)` → `#0059b8` (dark theme: `#1d4ed8`)
- **Status Text**: `var(--success-text)`, `var(--warning-text)`, `var(--error-text)`, `var(--info-text)` - Status-colored text; `var(--success)` etc. are for icons, borders and dots
- **Status Solid**: `var(--success-solid)`, `var(--warning-solid)`, `var(--error-solid)`, `var(--info-solid)` - Status fills under white text
- **Chart Series**: `var(--isu-chart-1)` … `var(--isu-chart-6)` - Series colors, in this order

`--isu-primary` (`#007fff`) is the brand color for icons, borders and focus rings; as small text on white it is only 3.83:1, so use `--isu-primary-text` there. In dark theme it is a light blue; use `--isu-primary-solid` for filled surfaces with white text (5.17:1, hover 6.70:1).

### Typography
- **Heading**: Space Grotesk
- **Body**: Poppins

### Accessibility (WCAG2 AA Compliance)
The design system is built with accessibility in mind and follows WCAG2 AA standards:

- **Keyboard Navigation**: All interactive elements are keyboard accessible
- **Focus Indicators**: Visible focus states with minimum 3:1 contrast ratio
- **ARIA Attributes**: Proper ARIA labels, roles, and live regions
- **Screen Reader Support**: Semantic HTML and screen reader only content utilities
- **Skip Links**: Skip to main content functionality
- **Reduced Motion**: Respects `prefers-reduced-motion` user preference
- **Color Contrast**: All text meets WCAG2 AA contrast requirements (4.5:1 for normal text, 3:1 for large text)

### Dark Mode
The design system supports comprehensive dark mode with automatic theme switching:

#### Setup
```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <link rel="stylesheet" href="path/to/isu-design-system/dist/isu.css" />
</head>
<body>
  <!-- Content -->
</body>
</html>
```

#### Theme Switching
```javascript
ISU.setTheme('dark');   // 'light' | 'dark' | 'system'; remembered (localStorage), synced across tabs
ISU.toggleTheme();      // light ↔ dark
```
Or without JavaScript: a button with `data-isu-theme-toggle`, or `data-isu-theme-set="light|dark|system"`. Add `dist/isu-theme.js` to `<head>` so the saved theme applies before the first paint. See [docs/agents/theming.md](docs/agents/theming.md).

#### CSS Classes
All components automatically adapt to the current theme:
- Background colors automatically switch
- Text colors adjust for contrast
- Borders and shadows update accordingly
- Semantic colors (success, error, warning) work in both themes

### Token Pipeline
```bash
# Edit tokens/colors.json, tokens/theme-light.json or tokens/theme-dark.json
# Run token build
npm run tokens

# Tokens are automatically included in build
npm run build
```

## 📚 Storybook Documentation

Comprehensive component documentation is available via Storybook:

```bash
npm run storybook
```

Visit `http://localhost:6006` to view:
- **Interactive Components**: All UI components with live controls
- **Design System Guide**: Typography, colors, spacing, and usage guidelines
- **Component Stories**: Real-world usage examples for each component
- **Responsive Testing**: View components at different screen sizes
- **Dark Mode Preview**: Test components in both light and dark themes

### Preview widths

Set `parameters: { previewWidth: 'field' }` on a story or its default export.
The decorator in `.storybook/preview.js` uses the same width classes as apps.
It maps `date`, `field`, `search` / `dateRange`, `textarea` and `table` to sizes sm, md, lg, xl and full.
Tables scroll horizontally within the preview. Omit the parameter for full-page layouts.
Edit `tokens/layout.json` and run `npm run build` to update widths in both places.

### Storybook sidebar

Start with **Data Display → Table → Overview** to compare four working
examples. Use **Forms → Selection → Overview** to compare Select, Combobox,
Multi Select and Dual Listbox. Choose a button below a demo to open its story.

| Category | Families and examples |
|---|---|
| Foundations | Logo, Typography (Headings, Body & Links, Quotes & Captions, Examples), Chart Colors, Keyboard Shortcuts |
| Layout | Structure (Container, Grid, Flex, Splitter), Forms (Field Widths, Form Grid), Hero |
| Forms | Control Sizes, Form Group, Inputs, Selection, Date, Search & Filters, File Upload, Rating, Slider |
| Actions | Button (Basic, Icon, Floating, Toggle Group), Chip, Copy Link |
| Navigation | Site, Sidebar, Menu, Tabs, Pagination, Step Indicator |
| Data Display | Table, Tree, Stat (Basic, Cards, Score), Accordion, Avatar, Badge, Card, Code Block, Description List, Image Slider, Tag, Timeline |
| Feedback | Messages, Loading, Empty State, Requirement Check |
| Overlays | Dialogs (Modal, Drawer), Contextual (Notification Menu, Popover, Tooltip) |
| Pages | Status Pages (403, 404, 500, 503) |

| Storybook path under Data Display | Factory | Use when |
|---|---|---|
| Table → Basic | `createTable` | A native table with optional borders, stripes or compact spacing is enough. |
| Table → Data Table | `createDataTable` | Users sort, search, page through or select records. |
| Table → Editable | `createEditableTable` | Users edit and validate rows before saving. |
| Table → Hierarchical | `createTreeTable` | Parent and child records share data columns. |
| Tree | `createTree` | Users browse or select nodes without comparing columns. |

Use **Long Content** under Drawer, Modal or Menu to check how long file names
wrap. **Record Details** in Drawer and Modal and **Record Actions** in Menu
share a sample delivery record. Preview and Download use the same local text
file. The Form examples validate locally and do not submit data to a server.

Use **Navigation → Tabs → Basic** for the public `createTabs` API.
**Legacy** documents the deprecated direct import from `Navigation.js`.

Use `Category/Family/Component` for related components and `Category/Component`
for independent ones. Keep meta IDs and export names stable when moving
stories. Use `storyName` for concise labels without changing saved links.

## 🤖 Automated Publishing

A push to `main` only runs build and package checks. Prepare the version in
`package.json`, the lockfile, both JavaScript banners and `ISU.version` in
`src/js/index.js` together. Update the changelog and wait for CI on that commit.

The npm maintainer can publish the prepared version **once** using either route.

- Publish a GitHub release from the prepared commit with a matching tag such as
  `v3.7.0`. Publishing the release triggers the npm workflow automatically.
- Alternatively, run **Actions → Publish to NPM** on the prepared ref and enter
  the exact package version such as `3.7.0` in `expected_version`.

Both routes require the repository secret `NPM_TOKEN` and reject a mismatched
version before building. Neither route increments the version. Do not run
`npm version` or `npm run release` again for an already prepared version.

### Release Types
- **patch** (`1.0.0` → `1.0.1`): Bug fixes
- **minor** (`1.0.0` → `1.1.0`): New features
- **major** (`1.0.0` → `2.0.0`): Breaking changes

### Commit Convention
Use conventional commits for automatic changelog generation:
- `feat:` - New features (minor version bump)
- `fix:` - Bug fixes (patch version bump)
- `BREAKING CHANGE:` - Breaking changes (major version bump)

## 📁 Project Structure

```
isu-design-system/
├── src/
│   ├── css/
│   │   ├── isu.css              # Main CSS source with dark theme
│   │   └── utilities.css        # Additional utility classes
│   ├── components/              # Component JavaScript and Stories
│   │   ├── Button.js            # Button component and stories
│   │   ├── Card.js              # Layout components and stories
│   │   ├── Input.js             # Form components and stories
│   │   ├── Feedback.js          # Alert, badge, spinner components
│   │   ├── Navigation.js        # Breadcrumb, pagination components
│   │   ├── Typography.js        # Text components and stories
│   │   ├── Logo.js              # Logo component
│   │   ├── Timeline.js          # Timeline component for process tracking
│   │   ├── StepIndicator.js     # Multi-step form indicator
│   │   ├── FileUpload.js        # File upload component
│   │   ├── RequirementCheck.js  # Requirement validation display
│   │   ├── ScoreDisplay.js      # Score/metric display component
│   │   └── Table.js              # Data table component
│   ├── js/
│   │   ├── index.js             # Package entry (named exports + ISU object)
│   │   ├── auto-init.js         # Declarative data-isu-* API
│   │   ├── auto-start.js        # When the first auto-init runs
│   │   └── config.js            # configure(): locale, labels, assetsPath
│   ├── css/generated/
│   │   └── tokens.css           # Auto-generated design tokens
│   ├── pages/                   # Maintenance + error page sources
│   ├── assets/fonts/            # Embedded standalone page fonts (OFL)
│   └── assets/logos/            # University logos (EN/TR variants)
├── bin/                        # CLI (`npx isu-design-system agents`)
├── docs/agents/                # Guide for AI coding agents (shipped in the package)
├── scripts/build-pages.mjs     # Builds dist/{503,404,403,500}.html
├── scripts/build-types.mjs     # JSDoc → dist/types (.d.ts for the vanilla API)
├── scripts/check-control-sizes.mjs # Headless Chrome control & layout checks
├── dist/isu.css                # Built CSS for distribution
├── dist/*.html                 # Self-contained maintenance / error pages
├── dist/types/                 # Generated TypeScript declarations
├── tailwind-preset.js          # Tailwind CSS preset for downstream projects
├── tokens/*.json               # Design token definitions
├── build-tokens.js             # Style Dictionary build script
├── .storybook/                 # Storybook configuration
├── .github/workflows/          # GitHub Actions CI/CD
└── package.json                # Project configuration
```

## 📝 License

MIT License - Istinye University

---

Development contribution: [Adem Aydemir](https://github.com/ademaydemir)
