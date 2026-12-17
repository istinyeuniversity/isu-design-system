# Theming, colors and fonts

## Dark mode

Set `data-theme="dark"` on `<html>` (`"light"` or no attribute = light).
Every `isu-*` class and CSS variable switches with it. The library does not
follow `prefers-color-scheme` by itself; the app decides:

```ts
const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.theme = dark ? 'dark' : 'light';
```

Tailwind in the app: `dark:` variants work with the same attribute when the
app's CSS declares `@custom-variant dark (&:is([data-theme="dark"] *));`
(Tailwind v4), or uses the published preset (v3, see below).

## CSS variables

Use these in app CSS instead of hex values; they change with the theme.

| Group | Variables |
|---|---|
| Brand | `--isu-primary`, `--isu-primary-dark`, `--isu-primary-light`, `--isu-neutral`, `--isu-neutral-dark` |
| Surfaces | `--bg-primary` (page), `--bg-secondary`, `--bg-tertiary`, `--bg-hover` |
| Text | `--text-primary`, `--text-secondary`, `--text-tertiary`, `--text-muted`, `--text-disabled` |
| Borders, focus | `--border-primary`, `--border-secondary`, `--border-focus` |
| Status | `--success`, `--error`, `--warning`, `--info`, each with `-bg` and `-border` |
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
`--text-muted` and `--text-disabled` are low-contrast by design (hints,
disabled states).

## Fonts

`dist/isu.css` loads Poppins and Space Grotesk from Google Fonts. An app that
must not call Google (privacy policy, offline intranet) should self-host the
two fonts and override nothing else: the CSS refers to them by family name.

## Tailwind preset

For apps that use Tailwind themselves:

```js
// tailwind.config.js (Tailwind v3)
import isuPreset from 'isu-design-system/tailwind-preset.js';
export default { presets: [isuPreset], content: ['./src/**/*.{ts,tsx}'] };
```

It provides `primary` / `neutral` colors, the fonts and
`darkMode: ['class', '[data-theme="dark"]']`. Prefer the `isu-*` classes and
CSS variables for anything the library already styles.
