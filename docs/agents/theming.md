# Theming, colors and fonts

## Dark mode

The CSS follows `data-theme` on `<html>`: `"dark"` = dark, anything else =
light. Switch it with the library instead of setting the attribute by hand:
the choice is remembered (localStorage `isu-theme`, shared by every tab and
app on the same origin), `'system'` follows the OS and tracks its changes,
and other tabs switch along.

**1. No flash on load.** In `<head>`, before the stylesheet:

```html
<script src="/static/isu-design-system/dist/isu-theme.js"></script>
```

(`isu-design-system/isu-theme.js` from the package; under 1 KB.) For server-rendered HTML, inline the result of `getThemeScript()` in the head before loading CSS.

**2. One button for the whole app** (no JS to write; see
[classes.md](classes.md#theme-switch--behavior-data-isu-theme-toggle-data-isu-theme-set)):

```html
<button type="button" class="isu-icon-button isu-icon-button-md isu-icon-button-ghost" data-isu-theme-toggle aria-label="Koyu tema">…</button>
```

**3. Or from code:**

```ts
import { setTheme, toggleTheme, getTheme, getThemePreference, onThemeChange } from 'isu-design-system';

setTheme('dark');            // 'light' | 'dark' | 'system'
toggleTheme();               // light ↔ dark, returns the theme now applied
getTheme();                  // 'light' | 'dark' (applied now)
getThemePreference();        // 'light' | 'dark' | 'system' (the user's choice)
const stop = onThemeChange(({ theme, preference }) => chart.redraw(theme));
```

`onThemeChange` is the same as listening for `isu:themechange` on
`document`; it also fires for OS and other-tab changes.

Apps that only need the theme API (e.g. a React app that uses the CSS and
nothing else from isu.js) can import it alone, without the component bundle.
Call `initTheme()` once; the full bundle does that itself:

```ts
import { initTheme, getTheme, toggleTheme, onThemeChange } from 'isu-design-system/src/js/theme.js';

initTheme(); // follow OS and other-tab changes
```

**Default** (no saved choice) is what the server renders: `<html
data-theme="light">` or no attribute = light, `"dark"` = dark,
`"system"` = follow the OS. Apps that never call the theme API behave as
before.

Native controls (scrollbars, date inputs, autofill) follow the theme through
`color-scheme`.

Tailwind in the app: `dark:` variants work with the same attribute when the
app's CSS declares `@custom-variant dark (&:is([data-theme="dark"] *));`
(Tailwind v4), or uses the published preset (v3, see below).

## CSS variables

Use these in app CSS instead of hex values; they change with the theme.

| Group | Variables |
|---|---|
| Brand | `--isu-primary`, `--isu-primary-dark`, `--isu-primary-light` (icons, borders, focus rings); `--isu-primary-text` (links and other primary-colored text, AA in both themes); `--isu-primary-solid`, `--isu-primary-solid-hover` (fills under white text, AA in both themes); `--isu-neutral`, `--isu-neutral-dark` |
| Surfaces | `--bg-primary` (page), `--bg-secondary`, `--bg-tertiary`, `--bg-hover` |
| Text | `--text-primary`, `--text-secondary`, `--text-tertiary`, `--text-muted`, `--text-disabled` |
| Borders, focus | `--border-primary`, `--border-secondary`, `--border-focus` |
| Status | `--success`, `--error`, `--warning`, `--info`, each with `-text` (status text, AA on white, on `-bg` and in dark theme), `-bg` and `-border`; the plain color is for icons, borders and dots; `--success-solid`, `--warning-solid`, `--error-solid` (each with `-hover`) and `--info-solid` (fills under white text, AA in both themes) |
| Charts | `--isu-chart-1` … `--isu-chart-6` (series colors) |
| Shadows | `--shadow-sm`, `--shadow-md`, `--shadow-lg` |
| Fonts | `--font-heading` (Space Grotesk), `--font-body` (Poppins) |

```css
.app-panel {
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-primary);
}
```

Use `--text-primary` / `--text-secondary` for text users must read.
`--text-muted` (hints, captions, placeholders) meets AA on the page, card and
input surfaces; `--text-disabled` is low-contrast by design.

For primary-colored text use `--isu-primary-text`, not `--isu-primary`: the
brand blue `#007fff` on white is only 3.83:1. The text color is derived from
`--isu-primary` (light: 80% of it mixed with black, `#0066cc`, 5.57:1; dark:
the same color), so it follows an app that overrides `--isu-primary` on
`:root` / `[data-theme="dark"]`.

Under white text or a white icon use `--isu-primary-solid`, not
`--isu-primary`: in dark theme `--isu-primary` is a light blue for links on a
dark surface, and white on it is only 2.54:1.

| Variable | Light (white text) | Dark (white text) |
|---|---|---|
| `--isu-primary-solid` | `#006ee6` (4.80:1) | `#2563eb` (5.17:1) |
| `--isu-primary-solid-hover` | `#0059b8` (6.73:1) | `#1d4ed8` (6.70:1) |
| `--success-solid` | `#047857` (5.48:1) | `#047857` (5.48:1) |
| `--success-solid-hover` | `#065f46` (7.68:1) | `#065f46` (7.68:1) |
| `--warning-solid` | `#b45309` (5.02:1) | `#b45309` (5.02:1) |
| `--warning-solid-hover` | `#92400e` (7.09:1) | `#92400e` (7.09:1) |
| `--info-solid` | `#2563eb` (5.17:1) | `#2563eb` (5.17:1) |
| `--error-solid` | `#dc2626` (4.83:1) | `#dc2626` (4.83:1) |
| `--error-solid-hover` | `#b91c1c` (6.47:1) | `#b91c1c` (6.47:1) |

For chart series take `--isu-chart-1`, `--isu-chart-2`, … in this order: neighbors
stay distinguishable with color blindness, and each color has at least 3:1 on a
card. Do not use `--warning` or `--error` for a series that is not a warning or
an error. The colors are for bars and lines, not for text.

```css
.app-badge {
  background: var(--isu-primary-solid);
  color: white;
}
```

## Fonts

`dist/isu.css` loads Poppins and Space Grotesk from Google Fonts. An app that
must not call Google (privacy policy, offline intranet) should self-host the
two fonts and override nothing else: the CSS refers to them by family name.

## Tailwind v4 control sizes

Load `isu-design-system/dist/isu.css` once at the app root. Add the following line to
the CSS file that already imports Tailwind, after the imports.

```css
@reference "isu-design-system/control-sizes.css";
```

Keep full class names in files scanned by Tailwind. For example,
`isu-control-md lg:pointer-fine:isu-control-xs` uses MD by default and XS from
the `lg` breakpoint (64rem by default) when the primary pointer is fine.
On hybrid devices the primary pointer determines which rule applies.
Use a base class even if you only want to override large screens.

The reference exposes size utilities without emitting a second copy of the library.
Use the public package path so changes to the generated files do not affect the app.

## Tailwind preset

For apps that use Tailwind themselves:

```js
// tailwind.config.js (Tailwind v3)
import isuPreset from 'isu-design-system/tailwind-preset.js';
export default { presets: [isuPreset], content: ['./src/**/*.{html,js,ts}'] };
```

It provides `primary` / `neutral` colors, the fonts and
`darkMode: ['class', '[data-theme="dark"]']`. Prefer the `isu-*` classes and
CSS variables for anything the library already styles.
