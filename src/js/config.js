// Library-wide settings: UI language, label overrides and asset paths.
//
// Backward compatibility: until `configure({ locale })` is called, every
// component keeps the default text it shipped with (some Turkish, some
// English). Choosing a locale makes all default texts consistent.
// Precedence: an option passed to a factory > `configure({ labels })` >
// the configured locale > the component's historical default.

/** @typedef {'tr' | 'en'} Locale */

const MESSAGES = {
  tr: {
    'treeTable.label': 'Hiyerarşik tablo',
    'treeTable.expand': 'Tümünü aç',
    'treeTable.collapse': 'Tümünü kapat',
    'editable.label': 'Düzenlenebilir tablo',
    'editable.actions': 'İşlemler',
    'editable.dirty': 'Kaydedilmemiş değişiklikler var',
    'editable.tooLong': 'Metin çok uzun',
    'editable.invalid': 'Geçersiz değer',
    'editable.add': 'Satır ekle',
    'editable.remove': 'Satırı sil',
    'editable.save': 'Kaydet',
    'editable.saved': 'Kaydedildi',
    'editable.saving': 'Kaydediliyor…',
    'editable.failed': 'Değişiklikler kaydedilemedi.',
    'editable.original': 'Orijinal değer',
    'editable.decimal': 'Geçerli bir sayı girin.',
    'editable.all': 'Tümü',
    'editable.first': 'İlk sayfa',
    'editable.last': 'Son sayfa',
    'editable.count': 'kaydedilmemiş değişiklik',
    'editable.changed': 'değiştirildi, orijinal',
    'editable.undo': 'Değişiklikleri Geri Al',
    'editable.required': 'Bu alan zorunludur.',
    'dual.source': 'Kullanılabilir',
    'dual.target': 'Seçilenler',
    'dual.move': 'Aktar',
    'dual.back': 'Geri al',
    'dual.moveAll': 'Tümünü aktar',
    'dual.backAll': 'Tümünü geri al',
    'filters.label': 'Filtreler',
    'filters.clear': 'Tümünü temizle',
    'notifications.label': 'Bildirimler',
    'notifications.view': 'Tümünü gör',
    'notifications.readAll': 'Tümünü okundu işaretle',
    'notifications.read': 'Okundu işaretle',
    'notifications.unread': 'Okunmadı işaretle',
    'notifications.empty': 'Bildirim yok',
    'notifications.count': n => n + ' okunmamış',
    'common.close': 'Kapat',
    'common.loading': 'Yükleniyor',
    'combobox.empty': 'Sonuç bulunamadı',
    'combobox.error': 'Sonuçlar yüklenemedi',
    'common.search': 'Ara',
    'dateRange.current': 'Bu ay',
    'dateRange.month': 'Son 30 gün',
    'dateRange.week': 'Son 7 gün',
    'dateRange.invalid': 'Geçerli bir tarih aralığı seçin',
    'dateRange.end': 'Bitiş tarihini seçin',
    'dateRange.start': 'Başlangıç tarihini seçin',
    'dateRange.label': 'Tarih aralığı',
    'accordion.label': 'Akordeon',
    'avatarGroup.label': 'Avatar grubu',
    'avatarGroup.more': (n) => `${n} kişi daha`,
    'banner.dismiss': 'Kapat',
    'buttonGroup.label': 'Buton grubu',
    'chip.remove': (text) => `Kaldır: ${text}`,
    'confirm.title': 'Onay',
    'confirm.confirm': 'Onayla',
    'confirm.cancel': 'Vazgeç',
    'copyLink.copy': 'Kopyala',
    'copyLink.copied': 'Kopyalandı',
    'copyLink.failed': 'Kopyalanamadı',
    'copyLink.open': 'Bağlantıyı yeni sekmede aç',
    'copyLink.fallbackTarget': 'bağlantı',
    'drawer.close': 'Paneli kapat',
    'drawer.save': 'Kaydet',
    'fileUpload.type': 'Dosya türü desteklenmiyor',
    'fileUpload.size': 'Dosya çok büyük',
    'fileUpload.count': 'Dosya sayısı sınırı aşıldı',
    'fileUpload.remove': 'Dosyayı kaldır',
    'fileUpload.label': 'Dosya yükleme alanı',
    'fileUpload.text': 'Dosyanızı seçin',
    'fileUpload.hint': 'PDF veya DOC, max 20MB',
    'footer.contact': 'İletişim',
    'footer.links': 'Hızlı Linkler',
    'iconButton.fallbackLabel': 'İkon butonu',
    'imageSlider.label': 'Görsel galerisi',
    'imageSlider.roleDescription': 'carousel',
    'imageSlider.prev': 'Önceki görsel',
    'imageSlider.next': 'Sonraki görsel',
    'imageSlider.dots': 'Görsel seçimi',
    'imageSlider.goTo': (n) => `${n}. görsele git`,
    'kbd.shortcut': 'Klavye kısayolu',
    'loadingOverlay.text': 'Yükleniyor...',
    'logo.alt': 'İstinye Üniversitesi logosu',
    'menu.label': 'Menü',
    'popover.label': 'Ayrıntılar',
    'modal.close': 'Pencereyi kapat',
    'multiSelect.placeholder': 'Seçiniz',
    'multiSelect.summary': (count) => `${count} seçenek seçili`,
    'multiSelect.selectAll': 'Tümünü seç',
    'multiSelect.clear': 'Temizle',
    'multiSelect.open': 'Seçenekleri aç',
    'multiSelect.searchPlaceholder': 'Ara...',
    'multiSelect.searchLabel': 'Seçeneklerde ara',
    'navBar.toggle': 'Menüyü aç/kapat',
    'numberInput.decrement': 'Azalt',
    'numberInput.increment': 'Arttır',
    'pagination.label': 'Sayfalama',
    'pagination.prev': 'Önceki sayfa',
    'pagination.next': 'Sonraki sayfa',
    'pagination.page': (n) => `Sayfa ${n}`,
    'pinInput.label': 'Doğrulama kodu',
    'progress.label': 'İlerleme',
    'pinInput.digit': (i, n) => `Hane ${i} / ${n}`,
    'rating.label': 'Puan',
    'rating.star': (n) => `${n} yıldız`,
    'rating.valueText': (val, max) => `${val} / ${max}`,
    'requirement.met': (text) => `Şart sağlandı: ${text}`,
    'requirement.unmet': (text) => `Şart sağlanmadı: ${text}`,
    'scoreDisplay.label': 'Puan',
    'searchbar.placeholder': 'Ara…',
    'searchbar.label': 'Ara',
    'searchbar.clear': 'Aramayı temizle',
    'sidebar.label': 'Ana gezinme',
    'sidebarShell.trigger': 'Menü',
    'sidebarShell.drawerTitle': 'Gezinme',
    'sidebarShell.collapse': 'Kenar çubuğunu daralt',
    'sidebarShell.expand': 'Kenar çubuğunu genişlet',
    'skeleton.label': 'Yükleniyor',
    'slider.label': 'Kaydırıcı',
    'splitter.columns': 'Sütun ayırıcısı',
    'splitter.rows': 'Satır ayırıcısı',
    'stepIndicator.label': 'Form adımları',
    'stepIndicator.step': (n, label) => `Adım ${n}: ${label}`,
    'table.search': 'Tabloda ara…',
    'table.emptyTitle': 'Sonuç bulunamadı',
    'table.emptyDescription': 'Arama kriterinize uyan kayıt yok.',
    'table.noDataTitle': 'Veri yok',
    'table.noDataDescription': 'Henüz hiç kayıt bulunmuyor.',
    'table.rowsPerPage': 'Sayfa başına',
    'table.range': (from, to, total) => `${from}-${to} / ${total}`,
    'table.prev': 'Önceki sayfa',
    'table.next': 'Sonraki sayfa',
    'table.selectAll': 'Tümünü seç',
    'table.selectRow': 'Satırı seç',
    'table.resize': 'Genişliği değiştirmek için sürükleyin',
    'tabs.label': 'Sekmeler',
    'timeline.label': 'Zaman çizelgesi',
    'timeline.actor': 'İşlemi yapan',
    'toggleGroup.label': 'Seçim grubu',
    'tree.label': 'Ağaç',
    'tree.expand': 'Genişlet',
    'tree.collapse': 'Daralt',
  },
  en: {
    'treeTable.label': 'Hierarchical table',
    'treeTable.expand': 'Expand all',
    'treeTable.collapse': 'Collapse all',
    'editable.label': 'Editable table',
    'editable.actions': 'Actions',
    'editable.dirty': 'Unsaved changes',
    'editable.tooLong': 'Text is too long',
    'editable.invalid': 'Invalid value',
    'editable.add': 'Add row',
    'editable.remove': 'Remove row',
    'editable.save': 'Save',
    'editable.saved': 'Saved',
    'editable.saving': 'Saving…',
    'editable.failed': 'Changes could not be saved.',
    'editable.original': 'Original value',
    'editable.decimal': 'Enter a valid number.',
    'editable.all': 'All',
    'editable.first': 'First page',
    'editable.last': 'Last page',
    'editable.count': 'changed cells',
    'editable.changed': 'changed, original',
    'editable.undo': 'Undo changes',
    'editable.required': 'This field is required.',
    'dual.source': 'Available',
    'dual.target': 'Selected',
    'dual.move': 'Move',
    'dual.back': 'Move back',
    'dual.moveAll': 'Move all',
    'dual.backAll': 'Move all back',
    'filters.label': 'Filters',
    'filters.clear': 'Clear all',
    'notifications.label': 'Notifications',
    'notifications.view': 'View all',
    'notifications.readAll': 'Mark all as read',
    'notifications.read': 'Mark as read',
    'notifications.unread': 'Mark as unread',
    'notifications.empty': 'No notifications',
    'notifications.count': n => n + ' unread',
    'common.close': 'Close',
    'common.loading': 'Loading',
    'combobox.empty': 'No results',
    'combobox.error': 'Could not load results',
    'common.search': 'Search',
    'dateRange.current': 'This month',
    'dateRange.month': 'Last 30 days',
    'dateRange.week': 'Last 7 days',
    'dateRange.invalid': 'Choose a valid date range',
    'dateRange.end': 'Choose an end date',
    'dateRange.start': 'Choose a start date',
    'dateRange.label': 'Date range',
    'accordion.label': 'Accordion',
    'avatarGroup.label': 'Avatar group',
    'avatarGroup.more': (n) => `${n} more`,
    'banner.dismiss': 'Close',
    'buttonGroup.label': 'Button group',
    'chip.remove': (text) => `Remove: ${text}`,
    'confirm.title': 'Confirm',
    'confirm.confirm': 'Confirm',
    'confirm.cancel': 'Cancel',
    'copyLink.copy': 'Copy',
    'copyLink.copied': 'Copied',
    'copyLink.failed': 'Copy failed',
    'copyLink.open': 'Open link in new tab',
    'copyLink.fallbackTarget': 'link',
    'drawer.close': 'Close drawer',
    'drawer.save': 'Save',
    'fileUpload.type': 'Unsupported file type',
    'fileUpload.size': 'File too large',
    'fileUpload.count': 'File limit exceeded',
    'fileUpload.remove': 'Remove file',
    'fileUpload.label': 'File upload area',
    'fileUpload.text': 'Choose your file',
    'fileUpload.hint': 'PDF or DOC, max 20MB',
    'footer.contact': 'Contact',
    'footer.links': 'Quick Links',
    'iconButton.fallbackLabel': 'Icon button',
    'imageSlider.label': 'Image slider',
    'imageSlider.roleDescription': 'carousel',
    'imageSlider.prev': 'Previous slide',
    'imageSlider.next': 'Next slide',
    'imageSlider.dots': 'Slide selection',
    'imageSlider.goTo': (n) => `Go to slide ${n}`,
    'kbd.shortcut': 'Keyboard shortcut',
    'loadingOverlay.text': 'Loading...',
    'logo.alt': 'Istinye University logo',
    'menu.label': 'Menu',
    'popover.label': 'Details',
    'modal.close': 'Close dialog',
    'multiSelect.placeholder': 'Select',
    'multiSelect.summary': (count) => `${count} selected`,
    'multiSelect.selectAll': 'Select all',
    'multiSelect.clear': 'Clear',
    'multiSelect.open': 'Open options',
    'multiSelect.searchPlaceholder': 'Search...',
    'multiSelect.searchLabel': 'Search options',
    'navBar.toggle': 'Toggle navigation menu',
    'numberInput.decrement': 'Decrease',
    'numberInput.increment': 'Increase',
    'pagination.label': 'Pagination',
    'pagination.prev': 'Previous page',
    'pagination.next': 'Next page',
    'pagination.page': (n) => `Page ${n}`,
    'pinInput.label': 'Verification code',
    'progress.label': 'Progress',
    'pinInput.digit': (i, n) => `Digit ${i} of ${n}`,
    'rating.label': 'Rating',
    'rating.star': (n) => `${n} ${n === 1 ? 'star' : 'stars'}`,
    'rating.valueText': (val, max) => `${val} of ${max}`,
    'requirement.met': (text) => `Requirement met: ${text}`,
    'requirement.unmet': (text) => `Requirement not met: ${text}`,
    'scoreDisplay.label': 'Score',
    'searchbar.placeholder': 'Search…',
    'searchbar.label': 'Search',
    'searchbar.clear': 'Clear search',
    'sidebar.label': 'Primary navigation',
    'sidebarShell.trigger': 'Menu',
    'sidebarShell.drawerTitle': 'Navigation',
    'sidebarShell.collapse': 'Collapse sidebar',
    'sidebarShell.expand': 'Expand sidebar',
    'skeleton.label': 'Loading',
    'slider.label': 'Slider',
    'splitter.columns': 'Column divider',
    'splitter.rows': 'Row divider',
    'stepIndicator.label': 'Form steps',
    'stepIndicator.step': (n, label) => `Step ${n}: ${label}`,
    'table.search': 'Search table…',
    'table.emptyTitle': 'No results',
    'table.emptyDescription': 'No records match your search.',
    'table.noDataTitle': 'No data',
    'table.noDataDescription': 'There are no records yet.',
    'table.rowsPerPage': 'Rows per page',
    'table.range': (from, to, total) => `${from}-${to} of ${total}`,
    'table.prev': 'Previous page',
    'table.next': 'Next page',
    'table.selectAll': 'Select all',
    'table.selectRow': 'Select row',
    'table.resize': 'Drag to resize',
    'tabs.label': 'Tabs',
    'timeline.label': 'Timeline',
    'timeline.actor': 'Performed by',
    'toggleGroup.label': 'Toggle group',
    'tree.label': 'Tree',
    'tree.expand': 'Expand',
    'tree.collapse': 'Collapse',
  },
};

const DEFAULT_ASSETS_PATH = '/assets/logos';

export const toastPositions = Object.freeze({
  'top-left': 'top-4 left-4',
  'top-right': 'top-4 right-4',
  'bottom-left': 'bottom-4 left-4',
  'bottom-right': 'bottom-4 right-4',
});

export const DEFAULT_TOAST_DURATION = 5000;

/** @typedef {{ position: keyof typeof toastPositions, maxVisible: number, duration: number, deduplicate: boolean }} ToastConfig */
/** @type {ToastConfig} */
const defaultToast = { position: 'bottom-right', maxVisible: 3, duration: DEFAULT_TOAST_DURATION, deduplicate: true };

export function validToastDuration(ms) {
  return Number.isFinite(ms) && ms >= 0 && ms <= 2147483647;
}

const state = {
  toast: { ...defaultToast },
  /** @type {Locale | null} */
  locale: null,
  /** @type {Record<string, unknown>} */
  labels: {},
  assetsPath: DEFAULT_ASSETS_PATH,
};

/**
 * @typedef {object} ISUConfig
 * @property {Partial<ToastConfig>} [toast] Defaults for managed notifications.
 * @property {Locale | null} [locale] UI language for every default text. `null` restores the historical defaults.
 * @property {Record<string, string | ((...args: any[]) => string)>} [labels] Overrides for single texts, by key (see `getMessages()`); merged into earlier overrides.
 * @property {string} [assetsPath] URL prefix the logo files are served from (default `/assets/logos`).
 */

/**
 * Sets library-wide options. Call once at startup, before creating components:
 * right after the import, or in a script after `isu.js` (not in a
 * `DOMContentLoaded` listener, which runs after `data-isu-*` markup is upgraded).
 * Options passed directly to a factory always win over these settings.
 * @param {ISUConfig} [config]
 * @returns {void}
 */
export function configure({ locale, labels, assetsPath, toast } = {}) {
  const next = { ...state.toast, ...toast };
  if (typeof next.position !== 'string' || !Object.prototype.hasOwnProperty.call(toastPositions, next.position)
    || !Number.isSafeInteger(next.maxVisible) || next.maxVisible < 1
    || !validToastDuration(next.duration)
    || typeof next.deduplicate !== 'boolean') {
    throw new TypeError('ISU.configure: invalid toast settings.');
  }
  if (locale !== undefined) {
    if (locale !== null && !MESSAGES[locale]) {
      throw new TypeError(`ISU.configure: unsupported locale "${locale}" (use 'tr' or 'en').`);
    }
    state.locale = locale;
  }
  state.toast = next;
  if (labels) state.labels = { ...state.labels, ...labels };
  if (assetsPath !== undefined) {
    state.assetsPath = assetsPath ? String(assetsPath).replace(/\/+$/, '') : DEFAULT_ASSETS_PATH;
  }
}

/**
 * Current settings (a copy).
 * @returns {{ locale: Locale | null, labels: Record<string, unknown>, assetsPath: string, toast: ToastConfig }}
 */
export function getConfig() {
  return { toast: { ...state.toast }, locale: state.locale, labels: { ...state.labels }, assetsPath: state.assetsPath };
}

/**
 * Every default text for a locale, by key. Useful as the key list for `configure({ labels })`.
 * @param {Locale} locale
 * @returns {Record<string, string | ((...args: any[]) => string)>}
 */
export function getMessages(locale) {
  return { ...(MESSAGES[locale] || {}) };
}

/** Restores the initial settings. Mainly for tests. */
export function resetConfig() {
  state.toast = { ...defaultToast };
  state.locale = null;
  state.labels = {};
  state.assetsPath = DEFAULT_ASSETS_PATH;
}

/**
 * Resolves a default text. `fallback` is the text the component used before
 * locales existed; it is returned when no locale or override applies.
 * Function messages are called with `args`.
 * @param {string} key
 * @param {unknown} fallback
 * @param {...unknown} args
 * @returns {any}
 */
export function t(key, fallback, ...args) {
  let message = fallback;
  if (Object.prototype.hasOwnProperty.call(state.labels, key)) {
    message = state.labels[key];
  } else if (state.locale && Object.prototype.hasOwnProperty.call(MESSAGES[state.locale], key)) {
    message = MESSAGES[state.locale][key];
  }
  return typeof message === 'function' && args.length ? message(...args) : message;
}

/**
 * Like `t`, but returns the message itself (a function stays a function).
 * @param {string} key
 * @param {unknown} fallback
 * @returns {any}
 */
export function message(key, fallback) {
  if (Object.prototype.hasOwnProperty.call(state.labels, key)) return state.labels[key];
  if (state.locale && Object.prototype.hasOwnProperty.call(MESSAGES[state.locale], key)) {
    return MESSAGES[state.locale][key];
  }
  return fallback;
}

/**
 * The configured locale, or `fallback` when none was set.
 * @template {string | undefined} F
 * @param {F} fallback
 * @returns {Locale | F}
 */
export function currentLocale(fallback) {
  return state.locale || fallback;
}

const warned = new Set();

/**
 * Logs a deprecation warning once per key.
 * @param {string} key
 * @param {string} text
 */
export function warnDeprecated(key, text) {
  if (warned.has(key) || typeof console === 'undefined') return;
  warned.add(key);
  console.warn(`[ISU] Deprecated: ${text}`);
}
