# Classes and behavior — the main way to use the library

Look comes from `isu-*` classes; behavior (open/close, keyboard, dismiss)
comes from `isu.js` through `data-isu-*` attributes. This works the same in
Django / Jinja / Razor templates, HTMX, plain HTML, Vue.

```html
<link rel="stylesheet" href="…/isu-design-system/dist/isu.css">
<script src="…/isu-design-system/dist/isu.js" defer></script>  <!-- only if you need behavior -->
```

In a bundler app: `import 'isu-design-system/dist/isu.css'` and, for
behavior, `import { init, configure } from 'isu-design-system'`, then call
`init(container)` once the markup is in the DOM (see
[Behavior in HTMX](#behavior-in-htmx)).

Built-in texts (close labels, calendar, …) follow `configure({ locale: 'tr' })`
([index.md](index.md)). Text you write in the markup is yours. With script
tags, call it in a deferred script after `isu.js`, not in a `DOMContentLoaded`
listener ([details](vanilla.md#when-to-call-configure)):

```html
<script src="…/isu-design-system/dist/isu.js" defer></script>
<script src="/static/app.js" defer></script>  <!-- ISU.configure({ locale: 'tr' }); -->
```

Every class in this file exists in `dist/isu.css` (checked by `npm test`).

## Rules for markup

- Root class + parts + modifiers: `isu-card` → `isu-card-title`, `isu-card-footer`;
  variants `isu-button-primary`, sizes `isu-button-sm`.
- Keep the ARIA attributes shown below; they are part of the component.
- Use real elements: `<button type="button">` for actions, `<a href>` for
  navigation, `<label for>` for form labels.
- Do not add Tailwind utilities for things a class already does (colors,
  spacing inside components). Layout around components is up to the app.

---

## Actions

### Button
```html
<button type="button" class="isu-button isu-button-primary">Kaydet</button>
<button type="submit" class="isu-button isu-button-primary isu-button-lg">Gönder</button>
<a href="/basvuru" class="isu-button isu-button-outline">Başvur</a>
<button type="button" class="isu-button isu-button-primary isu-button-loading" disabled aria-busy="true">Kaydediliyor</button>
```
Variants: `isu-button-primary`, `-secondary`, `-outline`, `-ghost`, `-success`, `-warning`, `-error`.
Sizes: `isu-button-xs`, `-sm`, `-md` (default), `-lg`, `-xl`.

### Button group
```html
<div class="isu-button-group" role="group" aria-label="Görünüm">
  <button type="button" class="isu-button isu-button-outline">Gün</button>
  <button type="button" class="isu-button isu-button-outline">Hafta</button>
</div>
```
Vertical: add `isu-button-group-vertical`.

### Icon button
```html
<button type="button" class="isu-icon-button isu-icon-button-md isu-icon-button-ghost" aria-label="Düzenle">
  <svg aria-hidden="true">…</svg>
</button>
```
`aria-label` is required. Variants: none (default), `isu-icon-button-primary`, `-outline`, `-ghost`, `-danger`. Sizes `-xs`, `-sm`, `-md` (default), `-lg`, `-xl`.

### Dropdown menu — behavior: `data-isu-menu`
```html
<div class="isu-menu-root" data-isu-menu>
  <button type="button" class="isu-button isu-button-outline">İşlemler</button>
  <div class="isu-menu isu-menu-bottom-start" aria-label="İşlemler">
    <a class="isu-menu-item" href="/kayit/12/duzenle">Düzenle</a>
    <hr class="isu-menu-divider">
    <button type="button" class="isu-menu-item isu-menu-item-danger" hx-delete="/kayit/12">Sil</button>
  </div>
</div>
```
isu.js adds the menu roles, opens on click / Enter / ArrowDown, moves with
arrow keys, closes on Escape, outside click and item click. Items keep their
own `href`, form or `hx-*` behavior. Placement: `isu-menu-bottom-start`,
`-bottom-end`, `-top-start`, `-top-end`. `data-close-on-select="false"` keeps
it open after a click.
Inside a container that scrolls or clips (a table scroll area, a modal body,
`overflow: hidden`), the open menu is positioned against its trigger with
`position: fixed`, so it is not cut off; it flips up when there is no room
below and closes when its trigger scrolls out of the container. Popovers do the same.

For a single choice, use buttons with `role="menuitemradio"` and
`aria-checked="true"` or `"false"` in the same menu. Closed panels take no
scroll space. Long menus scroll within the available viewport height.

### Popover

```html
<div data-isu-popover data-placement="bottom-start">
  <button type="button" class="isu-button isu-button-outline">Bildirimler</button>
  <div hidden>
    <label><input type="checkbox" class="isu-checkbox"> E-posta ile bildir</label>
  </div>
</div>
```

Use a button as the first child and a hidden panel as the second. The panel
uses the button's label unless given its own `aria-label` or `aria-labelledby`.
Choose `bottom-start`, `bottom-end`, `top-start` or `top-end`. The panel can flip
or center to fit the viewport. Escape restores focus to the button. Clicking
or moving focus outside closes the panel without trapping focus.

---

## Feedback

### Alert — dismiss: `data-isu-dismiss`
```html
<div class="isu-alert isu-alert-warning" role="alert">
  <div class="isu-alert-body">
    <div class="isu-alert-content">
      <h4 class="isu-alert-title">Dikkat</h4>
      <p class="isu-alert-description">Bilgilerinizi kontrol edin.</p>
    </div>
    <button type="button" class="isu-alert-dismiss" data-isu-dismiss aria-label="Kapat"><span aria-hidden="true">×</span></button>
  </div>
</div>
```
Variants: `isu-alert-success`, `-error`, `-warning`, `-info`. Use `role="alert"`
for error/warning, `role="status"` otherwise. Optional icon: put
`<div class="isu-alert-icon" aria-hidden="true"><svg>…</svg></div>` first in
`isu-alert-body`.

### Banner (page-wide message)
```html
<div class="isu-banner isu-banner-info" role="status">
  <div class="isu-banner-content">
    <div class="isu-banner-title">Planlı bakım</div>
    <div class="isu-banner-description">Cumartesi 02:00–04:00 arası sistem kullanılamayacak.</div>
  </div>
  <button type="button" class="isu-banner-close" data-isu-dismiss aria-label="Kapat"><span aria-hidden="true">×</span></button>
</div>
```
Variants: `isu-banner-info`, `-success`, `-warning`, `-error`. Sticky: add `isu-banner-sticky`.

### Toast (e.g. a flash message)
```html
<div class="isu-toast isu-toast-success" role="status">
  <div class="isu-flex isu-toast-content">
    <div class="isu-toast-text">
      <h4 class="isu-toast-title">Kaydedildi</h4>
      <p class="isu-toast-message">Değişiklikler kaydedildi.</p>
    </div>
    <button type="button" class="isu-alert-dismiss" data-isu-dismiss aria-label="Kapat"><span aria-hidden="true">×</span></button>
  </div>
</div>
```
`isu-toast` is fixed at the bottom right. Variants: `isu-toast-success`, `-error`, `-warning`, `-info`.
For automatic stacking and dismissal use `ISU.toast.success(message)` or the other variants.
From JS, `createToast()` returns an unpositioned `isu-toast-item` for your own stack.

### Badge and status badge
```html
<span class="isu-badge isu-badge-success">Onaylandı</span>
<span class="isu-badge isu-badge-warning isu-badge-md">Beklemede</span>
<span class="isu-status-badge isu-status-in-progress">Değerlendirmede</span>
```
Badge variants: `isu-badge-primary`, `-secondary`, `-success`, `-warning`, `-error`; sizes `-sm`, `-md`, `-lg`.
Status: `isu-status-in-progress`, `-pending`, `-hr`, `-completed`, `-rejected`.

### Tag
```html
<span class="isu-tag isu-tag-orange">Altyapı</span>
```
For labels whose color the user picks. Tones: `isu-tag-gray`, `-blue`, `-green`, `-yellow`, `-orange`, `-red`, `-purple`.
When the color means a status, use a badge instead.

### Chip — behavior: `data-isu-chip`
```html
<button type="button" class="isu-chip" data-isu-chip aria-pressed="true">Yazılım</button>
<button type="button" class="isu-chip" data-isu-chip aria-pressed="false">Altyapı</button>

<span class="isu-chip">Ayşe Yılmaz
  <button type="button" class="isu-chip-remove" data-isu-dismiss aria-label="Kaldır: Ayşe Yılmaz">×</button>
</span>
```
A click flips `aria-pressed` and fires a bubbling `change` event on the chip. Leave `data-isu-chip` out when the
app sets `aria-pressed` itself (e.g. React state). `data-isu-dismiss` removes the chip from the page.

### Spinner, progress, skeleton
```html
<div class="isu-spinner isu-spinner-md" role="status" aria-label="Yükleniyor"></div>

<div class="isu-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" aria-label="Yükleme">
  <div class="isu-progress-bar" style="width: 40%"></div>
</div>

<div role="status" aria-label="Yükleniyor">
  <span class="isu-skeleton isu-skeleton-heading" aria-hidden="true"></span>
  <span class="isu-skeleton isu-skeleton-text" aria-hidden="true"></span>
</div>
```
Skeleton shapes: `isu-skeleton-text` (`-sm`, `-lg`), `-heading`, `-circle`, `-rect`, `-button`; set width/height inline.

### Empty state
```html
<div class="isu-empty-state">
  <h3 class="isu-empty-state-title">Kayıt yok</h3>
  <p class="isu-empty-state-description">İlk kaydı oluşturarak başlayın.</p>
  <div class="isu-empty-state-actions"><a href="/yeni" class="isu-button isu-button-primary">Yeni kayıt</a></div>
</div>
```

---

## Forms

Use the same size for fields and buttons in one row. Add `isu-control-xs`, `isu-control-sm`,
`isu-control-md` (default), `isu-control-lg` or `isu-control-xl` to the field or compound field
wrapper for 28, 36, 44, 52 or 60px at a 16px root. For example, pair `isu-input isu-control-sm`
with `isu-button isu-button-primary isu-button-sm`. The JS factories accept `size` with the same
suffix. On auto-initialized date pickers, comboboxes, multi-selects and copy links, use
`data-size="sm"` on the element carrying the behavior attribute. Keep the native select's HTML `size` attribute for the number of visible rows.

For FilterToolbar, EditableTable and DualListbox, put one base class on the component root,
for example `isu-control-md lg:pointer-fine:isu-control-xs`. The base class opts in to
group sizing. Keep the responsive variant on the same element. Avoid per-field height,
padding or font overrides. Checkbox, chip and table row sizes remain independent.

### Field with label, help and error
```html
<div class="isu-form-group">
  <label class="isu-form-label" for="ad">Ad Soyad</label>
  <input id="ad" name="ad" type="text" class="isu-input" required
         aria-invalid="true" aria-describedby="ad-help ad-error">
  <p class="isu-form-help" id="ad-help">Kimlikteki gibi yazın.</p>
  <p class="isu-form-error" id="ad-error">Bu alan zorunludur.</p>
</div>
```
Error look: `aria-invalid="true"` on the control (the older `error` class also works).

### Select, textarea, checkbox, radio
```html
<select class="isu-select" name="bolum">
  <option value="">Seçiniz</option>
  <option value="bm">Bilgisayar Mühendisliği</option>
</select>

<textarea class="isu-textarea" name="aciklama" rows="4"></textarea>

<label class="isu-flex isu-choice-label">
  <input type="checkbox" class="isu-checkbox" name="kvkk"><span class="isu-body-sm">KVKK metnini okudum</span>
</label>

<label class="isu-flex isu-choice-label">
  <input type="radio" class="isu-radio" name="tur" value="lisans"><span class="isu-body-sm">Lisans</span>
</label>
```

### Switch (pure CSS, a checkbox)
```html
<label class="isu-switch">
  <input type="checkbox" class="isu-switch-input" role="switch" name="bildirim" checked>
  <span class="isu-switch-track"><span class="isu-switch-thumb"></span></span>
  <span class="isu-switch-label">E-posta bildirimleri</span>
</label>
```
Sizes: add `isu-switch-sm` or `isu-switch-lg` on the label.

### Date picker — behavior: `data-isu-date-picker`
```html
<label class="isu-form-label" for="dogum">Doğum tarihi</label>
<input id="dogum" name="dogum_tarihi" data-isu-date-picker value="2001-05-14" min="1950-01-01" max="2010-12-31" required>
```
isu.js replaces it with the ISU calendar (Turkish months, `GG.AA.YYYY`
display). The form still submits `dogum_tarihi=2001-05-14` (YYYY-MM-DD, like a
native date input) and the input fires `change`. `data-locale="en"` for English.

### Date range picker

```html
<div class="isu-width-lg" data-isu-date-range-picker aria-label="Başvuru tarihleri">
  <input type="date" name="starts_on" aria-label="Başlangıç" min="2026-01-01" required>
  <input type="date" name="ends_on" aria-label="Bitiş" max="2026-12-31" required>
</div>
```

The two native inputs remain usable without JS. The picker uses the first
input's min and the second input's max. Set both values to prefill the range.
Use `data-locale="en"` for English or `data-show-presets="false"` to hide
the last 7 days, last 30 days and current month shortcuts.

### Searchable single select — behavior: `data-isu-combobox`
```html
<label for="department">Bölüm</label>
<select id="department" name="department" data-isu-combobox data-placeholder="Bölüm ara" required>
  <option value="">Bölüm seçin</option>
  <option value="cs">Bilgisayar Mühendisliği</option>
  <option value="med">Tıp</option>
</select>
```
The original select submits the selected value and emits change events.
Use an empty option for an initially blank selection. Type to filter, use
arrow keys and Enter to select, or Escape to discard a search. Clear the
field to clear the selection. For remote results see [Combobox](vanilla.md#combobox).

### Multi select — behavior: `data-isu-multi-select`
```html
<select name="diller" multiple data-isu-multi-select>
  <option value="tr" selected>Türkçe</option>
  <option value="en">İngilizce</option>
</select>
```
Becomes a checkbox popover; the native select stays in sync and is submitted.
Filter bars: `data-isu-filter-select`. Search box: `data-searchable`.

### Search bar
```html
<form class="isu-searchbar" role="search" action="/ara">
  <span class="isu-searchbar-icon" aria-hidden="true"><svg>…</svg></span>
  <input type="search" name="q" class="isu-searchbar-input" placeholder="Ara…" aria-label="Ara">
</form>
```

---

## Overlays

### Modal — behavior: `data-isu-modal-target`
```html
<button type="button" class="isu-button isu-button-error" data-isu-modal-target="#sil-onay">Sil</button>

<template id="sil-onay" data-title="Kayıt silinsin mi?" data-size="sm">
  <p class="isu-body">Bu işlem geri alınamaz.</p>
  <div class="isu-modal-footer">
    <button type="button" class="isu-button isu-button-ghost" data-isu-close>Vazgeç</button>
    <form method="post" action="/kayit/12/sil"><button class="isu-button isu-button-error">Sil</button></form>
  </div>
</template>
```
The template content is copied into a modal on each click (focus trap,
Escape, backdrop click). `data-isu-close` on any element inside closes it.
ISU initializes `data-isu-*` components inside the template each time the modal opens.
Sizes: `sm`, `md`, `lg`, `xl`, `full`. HTMX inside the template: call
`htmx.process(modal)` or put the `hx-*` on a form that posts normally.

### Drawer — behavior: `data-isu-drawer-target`
```html
<button type="button" class="isu-button isu-button-outline" data-isu-drawer-target="#filtreler">Filtreler</button>
<template id="filtreler" data-title="Filtreler" data-side="right" data-size="md">
  …form…
  <button type="button" class="isu-button isu-button-ghost" data-isu-close>Kapat</button>
</template>
```
ISU initializes `data-isu-*` components inside the template each time the drawer opens.
For a single form add `data-form-actions` to the template and optionally
`data-submit-label` and `data-cancel-label`. A single submit button moves into
the footer, keeping native validation. Handle submit in the application.
Sides: `left`, `right`, `top`, `bottom`.

### Tooltip — behavior: `data-isu-tooltip`
```html
<button type="button" class="isu-icon-button isu-icon-button-ghost" data-isu-tooltip="Yardım" data-placement="top" aria-label="Yardım">?</button>
```

---

## Navigation and layout

### Navbar — mobile menu: `data-isu-nav-toggle`
```html
<nav class="isu-nav">
  <div class="isu-nav-container">
    <a class="isu-nav-brand" href="/"><img class="isu-nav-brand-logo" src="/static/logos/tr/logo-blue.svg" alt="İstinye Üniversitesi"><span>Uygulama</span></a>
    <div class="isu-nav-menu">
      <a class="isu-nav-link active" href="/" aria-current="page">Ana sayfa</a>
      <a class="isu-nav-link" href="/raporlar">Raporlar</a>
    </div>
    <button type="button" class="isu-nav-mobile-btn" data-isu-nav-toggle aria-controls="ana-menu" aria-expanded="false" aria-label="Menüyü aç/kapat">☰</button>
  </div>
  <div class="isu-nav-mobile" id="ana-menu">
    <div class="isu-nav-mobile-menu">
      <a class="isu-nav-mobile-link active" href="/" aria-current="page">Ana sayfa</a>
      <a class="isu-nav-mobile-link" href="/raporlar">Raporlar</a>
    </div>
  </div>
</nav>
```

### Sidebar — groups: `data-isu-sidebar`
```html
<aside class="isu-sidebar" data-isu-sidebar>
  <div class="isu-sidebar-content isu-scroll">
    <nav class="isu-sidebar-nav" aria-label="Ana gezinme">
      <div class="isu-sidebar-section">
        <h3 class="isu-sidebar-section-title">Genel</h3>
        <a class="isu-sidebar-link isu-sidebar-link-active" href="/" aria-current="page">
          <span class="isu-sidebar-link-main"><span class="isu-sidebar-link-label">Panel</span></span>
        </a>
        <div class="isu-sidebar-group" data-open="false">
          <button type="button" class="isu-sidebar-group-trigger">
            <span class="isu-sidebar-link-main"><span class="isu-sidebar-link-label">Ayarlar</span></span>
          </button>
          <div class="isu-sidebar-group-items">
            <a class="isu-sidebar-child-link" href="/ayarlar/profil">Profil</a>
          </div>
        </div>
      </div>
    </nav>
  </div>
</aside>
```
`data-open="true"` opens a group initially (e.g. when a child is the current page).

### Breadcrumb
```html
<nav class="isu-breadcrumb" aria-label="Konum">
  <a class="isu-breadcrumb-link" href="/">Ana sayfa</a>
  <span class="isu-breadcrumb-separator" aria-hidden="true">/</span>
  <span class="isu-breadcrumb-current" aria-current="page">Başvurular</span>
</nav>
```

### Pagination (server-rendered links)
```html
<nav class="isu-pagination" aria-label="Sayfalama">
  <a class="isu-pagination-prev" href="?page=1"><span class="isu-sr-only">Önceki sayfa</span>‹</a>
  <a class="isu-pagination-link" href="?page=1" aria-label="Sayfa 1">1</a>
  <a class="isu-pagination-link active" href="?page=2" aria-label="Sayfa 2" aria-current="page">2</a>
  <span class="isu-pagination-item isu-pagination-ellipsis" aria-hidden="true">…</span>
  <a class="isu-pagination-link" href="?page=9" aria-label="Sayfa 9">9</a>
  <a class="isu-pagination-next" href="?page=3"><span class="isu-sr-only">Sonraki sayfa</span>›</a>
</nav>
```

### Tabs — behavior: `data-isu-tabs`
```html
<div data-isu-tabs data-variant="line" data-default-value="genel">
  <div data-isu-tab data-value="genel" data-label="Genel">…</div>
  <div data-isu-tab data-value="belgeler" data-label="Belgeler">…</div>
</div>
```
Variants `line`, `pills`; sizes `sm`, `md`, `lg`; `data-orientation="vertical"`.

### Accordion — behavior: `data-isu-accordion`
```html
<div data-isu-accordion data-type="single" data-collapsible="true">
  <div data-isu-accordion-item data-value="a" data-default-open>
    <div data-isu-accordion-title>Başvuru koşulları</div>
    <div data-isu-accordion-body>…</div>
  </div>
</div>
```
`data-type="multiple"` lets several items stay open.

### Steps and timeline
```html
<div class="isu-step-indicator" role="list" aria-label="Başvuru adımları">
  <div class="isu-step completed" role="listitem"><div class="isu-step-circle" aria-hidden="true">1</div><div class="isu-step-label">Bilgiler</div></div>
  <div class="isu-step active" role="listitem" aria-current="step"><div class="isu-step-circle" aria-hidden="true">2</div><div class="isu-step-label">Belgeler</div></div>
  <div class="isu-step pending" role="listitem"><div class="isu-step-circle" aria-hidden="true">3</div><div class="isu-step-label">Onay</div></div>
</div>

<div class="isu-timeline" role="list" aria-label="Başvuru geçmişi">
  <div class="isu-timeline-item completed" role="listitem">
    <div class="isu-timeline-marker" aria-hidden="true"></div>
    <div class="isu-timeline-content">
      <h3 class="isu-timeline-title">Başvuru alındı</h3>
      <time class="isu-timeline-date" datetime="2026-12-01">01.12.2026</time>
    </div>
  </div>
</div>
```
Step / timeline states: `completed`, `active`, `pending`.

### Layout
```html
<main class="isu-container">
  <section class="isu-section">
    <div class="isu-grid isu-grid-3">…</div>
    <div class="isu-flex isu-flex-justify-between isu-flex-align-center">…</div>
  </section>
</main>
```
Grid: `isu-grid-2`, `-3`, `-4` (responsive). Flex: `isu-flex` + `isu-flex-justify-start` / `-end` / `-center` /
`-between` / `-around`, `isu-flex-align-start` / `-end` / `-center` / `-stretch`, `isu-flex-column`.

### Responsive forms

```html
<form class="isu-form-grid isu-form-grid-3">
  <label>Ad soyad<input class="isu-input" name="name"></label>
  <label>Fakülte<input class="isu-input" name="faculty"></label>
  <label>Bölüm<input class="isu-input" name="department"></label>
</form>
<div class="isu-width-md">
  <input class="isu-input" aria-label="Ara" type="search">
</div>
```

Use one wrapper per field. The grid responds to viewport width, while width
classes fill their parent up to a maximum. Apply them to a block or grid item.

| Class | Below 48rem | From 48rem | From 64rem |
|---|---|---|---|
| `isu-form-grid-2` | 1 | 2 | 2 |
| `isu-form-grid-3` | 1 | 2 | 3 |
| `isu-form-grid-4` | 1 | 2 | 4 |

Use `isu-form-grid` alone for a single column. Available width classes are
`isu-width-xs`, `isu-width-sm`, `isu-width-md`, `isu-width-lg`, `isu-width-xl`
and `isu-width-full`. No JavaScript is needed.

### Theme switch — behavior: `data-isu-theme-toggle`, `data-isu-theme-set`
```html
<!-- in <head>, before isu.css: applies the saved theme before the first paint -->
<script src="/static/isu-design-system/dist/isu-theme.js"></script>

<!-- one button: light ↔ dark for the whole app, remembered on the next visit -->
<button type="button" class="isu-icon-button isu-icon-button-md isu-icon-button-ghost" data-isu-theme-toggle aria-label="Koyu tema">
  <svg aria-hidden="true">…</svg>
</button>

<!-- or a choice that includes following the operating system -->
<div class="isu-button-group" role="group" aria-label="Tema">
  <button type="button" class="isu-button isu-button-outline" data-isu-theme-set="light">Açık</button>
  <button type="button" class="isu-button isu-button-outline" data-isu-theme-set="dark">Koyu</button>
  <button type="button" class="isu-button isu-button-outline" data-isu-theme-set="system">Sistem</button>
</div>
```
isu.js keeps `aria-pressed` on these buttons in step with the theme (the
toggle is pressed in dark theme), so give the toggle a fixed label such as
"Koyu tema". Default without a saved choice: `<html data-theme>` from the
server (`light`, `dark`, or `system` = follow the OS). JS API and details:
[theming.md](theming.md).

---

## Data display

### Card
```html
<div class="isu-card isu-card-hover-lift">
  <h3 class="isu-heading-4 isu-card-title">Başvurular</h3>
  <p class="isu-body">Bu dönem 125 başvuru alındı.</p>
  <div class="isu-card-footer"><a class="isu-link" href="/basvurular">Tümünü gör</a></div>
</div>
```

### Stat card
```html
<div class="isu-stat-card">
  <div class="isu-stat">
    <div class="isu-stat-header"><span class="isu-stat-label">Başvuru</span></div>
    <p class="isu-stat-value">125</p>
    <div class="isu-stat-footer">
      <span class="isu-stat-trend isu-stat-trend-up">+12%</span>
      <span class="isu-stat-description">geçen döneme göre</span>
    </div>
  </div>
</div>
```
Trend: `isu-stat-trend-up`, `-down`, `-neutral`. Accent border: `isu-stat-card-accent` (+ `isu-stat-card-success`, `-warning`, `-error`, `-info`).

### Table
```html
<table class="isu-table">
  <caption>Öğrenciler</caption>
  <thead><tr><th scope="col">Ad</th><th scope="col">Bölüm</th></tr></thead>
  <tbody><tr><td>Ada Yılmaz</td><td>Bilgisayar Mühendisliği</td></tr></tbody>
</table>
```
Wrap wide tables in `isu-table-scroll`. Add `isu-table-compact`,
`isu-table-striped`, `isu-table-bordered` or `isu-data-table-sticky` to the
table. Apply `isu-data-table-align-right` to numeric headers and cells.
Sorting, search, paging and selection need `createDataTable` (JS).

### Hierarchical data, editing and filters

These hosts receive one factory instance as a child. Put JSON in `data-options`,
escaped for its HTML attribute by the server template engine. Use the same
data options as the JS factory. Use JS for functions such as cell renderers
and validators. Each host is initialized once by `ISU.init(container)`.
For EditableTable, DualListbox and FilterToolbar, set the base control size and
responsive variants on the host. Changing its classes updates the existing fields.

```html
<div data-isu-tree-table data-options='{"columns":[{"key":"name","label":"Birim"}],"rows":[{"id":1,"name":"Fakülte","children":[{"id":2,"name":"Bölüm"}]}]}'></div>
<div data-isu-editable-table data-options='{"columns":[{"key":"qty","label":"Adet","editor":"number","min":1,"required":true}]}'></div>
<div data-isu-dual-listbox data-options='{"items":[{"id":1,"label":"Ada"}],"name":"members"}'></div>
<div class="isu-control-md lg:pointer-fine:isu-control-xs" data-isu-filter-toolbar data-options='{"filters":[{"key":"unit","label":"Birim","advanced":true}]}'>
  <input name="unit" class="isu-input">
  <a href="/reports" class="isu-button isu-button-outline" data-action>Raporlar</a>
</div>
<div data-isu-notification-menu data-options='{"items":[{"id":"a","title":"Yeni talep"}]}'></div>
```

Listen on the host for bubbling `isu:change` events. The detail is the
selection, draft rows or criteria. TreeTable emits `isu:toggle` with
`[id, expanded]`. For [EditableTable](../EditableTable.md), JSON options include
`editMode: "cell"`, `pagination`, `rowKey`, `showAdd`, `showRemove` and `readOnly`.
Cell-mode events include `isu:cell-edit`, `isu:dirty-change`, `isu:sort`,
`isu:page-change`, `isu:validation-error` and `isu:save-error`.
Use the factory for Promise saves and render functions. EditableTable emits `isu:save` with rows (prevent default
to reject the local save) and `isu:cancel`. FilterToolbar reuses direct
input/select children matching a filter key by name and moves `data-action`
elements without cloning. NotificationMenu emits `isu:item`, `isu:read`
(detail `[item, read]`), `isu:read-all` and `isu:view-all`.

### Description list
```html
<dl class="isu-description-list">
  <div class="isu-description-list-item">
    <dt class="isu-description-list-label">Öğrenci No</dt>
    <dd class="isu-description-list-value">2026001</dd>
  </div>
</dl>
```

### Avatar
```html
<span class="isu-avatar isu-avatar-md" role="img" aria-label="Ada Yılmaz"><span class="isu-avatar-initials">AY</span></span>
<span class="isu-avatar isu-avatar-md"><img class="isu-avatar-image" src="/foto.jpg" alt="Ada Yılmaz"></span>
```
Sizes `isu-avatar-xs` … `-2xl`; shapes `isu-avatar-square`, `-rounded`; colors `isu-avatar-primary`, `-success`, ….

### Keyboard keys
```html
<span class="isu-kbd-group" aria-label="Klavye kısayolu: Ctrl + K">
  <kbd class="isu-kbd">Ctrl</kbd><span class="isu-kbd-plus" aria-hidden="true">+</span><kbd class="isu-kbd">K</kbd>
</span>
```

### Copy link — behavior: `data-isu-copy-link`
```html
<div data-isu-copy-link data-url="https://istinye.edu.tr/davet/7f3a" data-label="Davet bağlantısı"></div>
```

### Code block
```html
<pre class="isu-code-block" tabindex="0" role="region" aria-label="Örnek istek"><code>curl https://api.example.edu/projects</code></pre>
```
Long lines scroll sideways; `tabindex="0"` lets keyboard users scroll them.

### Hero (text over a photo)
```html
<section class="isu-hero" data-theme="dark">
  <img class="isu-hero-image" src="/static/campus.jpg" alt="">
  <h1 class="isu-heading-1">Tüm projeler tek yerde</h1>
  <p class="isu-body">Planla, izle ve raporla.</p>
</section>
```
Looks the same in both themes. The class adds the dark overlay and near-white text, at least 4.5:1 on any photo.
`data-theme="dark"` makes the components inside it dark. Padding and layout are the app's own.
For a label use `isu-badge isu-badge-secondary`; the other badges and the tags are translucent in dark theme and
lose contrast on a bright photo.

### Typography
```html
<h1 class="isu-heading-1">Başlık</h1>
<p class="isu-lead">Giriş paragrafı</p>
<p class="isu-body">Metin</p>
<p class="isu-caption-sm">2024001234</p>
<a class="isu-link" href="/">Bağlantı</a>      <!-- isu-link-subtle -->
<blockquote class="isu-quote">Alıntı</blockquote><cite class="isu-quote-author">Yazar</cite>
<span class="isu-sr-only">Sadece ekran okuyucu</span>
```

The complete text scale. There is one class per size and role, and no
other text classes exist: for 12 px text use `isu-caption-sm`. Do not add
Tailwind size or color utilities (`text-xs`, `text-gray-500`) next to them:
the class already sets the size and a theme-aware color.

| Class | Size | Color | Use for |
|---|---|---|---|
| `isu-heading-1` … `isu-heading-6` | 48 → 18 px | `--text-primary` (5–6: `--text-secondary`) | Headings, in document order |
| `isu-lead` | 20 px | `--text-primary` | Intro paragraph under a page title |
| `isu-body-lg` | 18 px | `--text-secondary` | Emphasized body text |
| `isu-body` | 16 px | `--text-secondary` | Body text |
| `isu-body-sm` | 14 px | `--text-tertiary` | Dense body text, table cells |
| `isu-caption` | 14 px | `--text-tertiary` | Notes, captions |
| `isu-caption-sm` | 12 px | `--text-muted` | Secondary detail under a value: ID, code, date |
| `isu-form-error` | 14 px | error red | Validation and limit messages |

---

## Behavior in HTMX

`isu.js` (script tag) runs `init(document)` on page load. Markup added later
needs one call:

```html
<!-- HTMX -->
<body hx-on::after-swap="ISU.init(event.detail.target)">
```

`init` is idempotent: calling it again on the same markup does nothing.
Click actions (`data-isu-dismiss`, `data-isu-chip`, `data-isu-close`, `data-isu-nav-toggle`,
`data-isu-theme-toggle`, `data-isu-theme-set`) work for any markup once `init` has run anywhere on the page.

## Reference: every `data-isu-*`

| Attribute | On | Does |
|---|---|---|
| `data-isu-modal-target="#id"` | button | Opens the `<template id>` as a modal (`data-title`, `data-size`, …) |
| `data-isu-drawer-target="#id"` | button | Opens the `<template id>` as a drawer (`data-title`, `data-side`, …) |
| `data-isu-close` | element in a modal/drawer | Closes it |
| `data-isu-chip` | `isu-chip` button | Flips `aria-pressed` and fires `change` |
| `data-isu-dismiss` | button in alert/banner/toast/chip | Removes it (or the closest match of its value, e.g. `data-isu-dismiss=".my-box"`) |
| `data-isu-nav-toggle` | button with `aria-controls` | Toggles `is-open` on the target |
| `data-isu-theme-toggle` | button | Switches the app between light and dark; `aria-pressed` = dark |
| `data-isu-theme-set="light\|dark\|system"` | button | Switches to that theme (`system` follows the OS); `aria-pressed` = current choice |
| `data-isu-popover` | Wrapper around button and panel | Non-modal dialog |
| `data-isu-tree-table` | div | Hierarchical rows with disclosure buttons |
| `data-isu-editable-table` | div | Validated editable rows |
| `data-isu-dual-listbox` | div | Transfer between two lists |
| `data-isu-filter-toolbar` | div | Search and configured filters |
| `data-isu-notification-menu` | div | Notification panel |
| `data-isu-menu` | `.isu-menu-root` | Dropdown menu behavior |
| `data-isu-sidebar` | `.isu-sidebar` | Collapsible groups |
| `data-isu-tabs` | container | Tabs from `data-isu-tab` children |
| `data-isu-accordion` | container | Accordion from `data-isu-accordion-item` children |
| `data-isu-tooltip="text"` | any element | Tooltip |
| `data-isu-date-range-picker` | Wrapper around two date inputs | Inclusive start and end as YYYY-MM-DD |
| `data-isu-date-picker` | `<input>` | ISU calendar, submits YYYY-MM-DD |
| `data-isu-combobox` | Single `<select>` | Filter options and select one value |
| `data-isu-multi-select`, `data-isu-filter-select` | `<select multiple>` | Checkbox multi-select |
| `data-isu-switch` | placeholder | Builds a switch from `data-label`, `data-checked`, … (or write the switch markup above) |
| `data-isu-copy-link` | placeholder | Copy field for `data-url` |
