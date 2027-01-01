---
name: isu-design-system
description: Use when building or changing UI in an app that depends on isu-design-system (Istinye University design system) — isu-* CSS classes, data-isu-* behavior (isu.js), JS factories, theming, i18n, or the shared maintenance / error pages.
---

# isu-design-system — guide for coding agents

This guide ships inside the npm package. To install it into a project, run
in the project root (also for apps that copy `isu.css` / `isu.js` instead of
installing the package):

```bash
npx isu-design-system@<version> agents   # the version the app uses, e.g. @3
```

It copies the guide to `.agents/skills/isu-design-system/` (stamped with the
version), adds a Claude Code skill in `.claude/skills/`, and adds one line
pointing to it to `AGENTS.md` (and to `CLAUDE.md` when Claude Code would not
read `AGENTS.md`). Commit these files. Run it again after upgrading;
`npx isu-design-system agents --check` fails when the copy is stale.

## Why it works this way

- **Classes first** because they work in every stack the university uses —
  Django, FastAPI/Jinja, Razor, HTMX, Vue, React `className` — with no
  build step and no framework runtime.
- **`data-isu-*` for behavior** because it upgrades the app's own markup:
  links, forms and `hx-*` attributes keep working, and server-rendered pages
  need no JavaScript of their own. There is one implementation of each
  behavior, shared by the attribute and the JS factory.
- **No React components** (removed in 3.0): one vanilla implementation is
  maintained instead of two that drift apart; React apps use the classes and
  `data-isu-*` attributes like everyone else.
- **CSS variables instead of colors** because light and dark themes switch
  by changing the variables (`data-theme="dark"`); a hard-coded color stays
  wrong in the other theme.
- **`isu-` prefix on every class** so the library never collides with the
  app's own CSS or another framework.
- **Accessibility built in** (WCAG 2 AA: ARIA, keyboard, focus) so every app
  gets it without re-implementing it; changing the markup can break it.

## How to use it (in this order)

1. **Classes for the look.** Write normal HTML with `isu-*` classes:
   `<button class="isu-button isu-button-primary">`. Works in every stack
   (Django, Razor, Jinja, HTMX, Vue). Markup for every
   component: [classes.md](classes.md). For [control sizes](classes.md#forms),
   use `isu-control-sm` on a field or [group root](vanilla.md#sizing-grouped-controls).
   See [responsive sizing](theming.md#tailwind-v4-control-sizes) for Tailwind v4.
2. **`data-isu-*` for behavior.** Modals, drawers, menus, tabs, accordions,
   date picker, multi-select, dismissible alerts, mobile navbar: add the
   attribute shown in [classes.md](classes.md) and load `dist/isu.js` (or call
   `init(container)` from `isu-design-system` in a bundled app).
3. **JS factories only when the UI is built in JS** — e.g. a data table with
   sorting and paging (`createDataTable`), or toasts from code
   (`createToast`): [vanilla.md](vanilla.md).
Always load the stylesheet once, at the app root:

```ts
import 'isu-design-system/dist/isu.css';   // or <link rel="stylesheet" href=".../dist/isu.css">
```

Colors, dark mode, fonts and tokens: [theming.md](theming.md).
Shared maintenance, 404, 403 and 500 pages: [pages.md](pages.md).

## Rules

1. **Reuse before you build.** Search [classes.md](classes.md) for an
   existing component before writing new markup.
   Do not restyle a library component with ad-hoc CSS; use its variant and
   size classes (`isu-button-outline`, `isu-button-sm`).
2. **Use the `isu-*` classes and CSS variables, never hard-coded colors.**
   `var(--isu-primary)`, `var(--text-primary)`, `var(--bg-secondary)`, … follow
   the active theme; a hex value does not.
3. **For JS factories, types are the source of truth for options.** Every factory has
   TypeScript declarations generated from its JSDoc:
   `node_modules/isu-design-system/dist/types/components/<Name>.d.ts`.
   Read the `<Name>Options` type there instead of guessing option names.
4. **Factories take one options object and return a DOM element** (some
   carry instance methods, e.g. `table.setPage(2)`). Unknown options are
   ignored silently, so a typo does not throw — check the types.
5. **String content options are inserted as HTML.** `content`, `footer`,
   `icon`, `description` of overlays and similar accept trusted markup.
   Never pass user input there: pass an `Element`, or text options such as
   `title` / `label`, which are always set as text.
6. **Accessibility is built in; do not remove it.** Keep the ARIA attributes,
   roles and keyboard handling the components add. Icon-only buttons need
   `ariaLabel`. Every form control needs a visible label.
7. **Language.** Built-in texts (close buttons, pagination, table labels, …)
   come from `configure()`. Call it once at startup, right after the import or
   in a deferred script after `isu.js` (see
   [vanilla.md](vanilla.md#when-to-call-configure)); per-component options
   still override it:

   ```ts
   import { configure } from 'isu-design-system';
   configure({ locale: 'tr' });               // or 'en'
   configure({ labels: { 'common.close': 'Kapat' } });
   ```

   Without `configure()`, texts keep their historical defaults (a mix of
   Turkish and English). `getMessages('en')` lists every key.
8. **Logo assets.** `createLogo` loads SVGs from `/assets/logos` by default.
   Copy `node_modules/isu-design-system/src/assets/logos` into the app's
   public folder, or point to where they are served:
   `configure({ assetsPath: '/static/isu/logos' })`.
9. **Deprecated options still work but warn once in the console.** Do not
   write new code with them: Alert/Toast `type` → `variant`, IconButton
   `variant: 'danger'` → `'error'`, `createTabs` from
   `src/components/Navigation.js` → `createTabs` from the main entry.
