import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Runs inside Chrome against the same bundles that consumers load.
function measure() {
  const checks = [];
  const errors = [];
  const icon = '<svg viewBox="0 0 24 24"></svg>';
  function check(name, element, height, square = false) {
    document.body.append(element);
    checks.push({ name, element, height, square });
  }

  for (const type of ['text', 'email', 'password', 'search', 'number', 'file', 'date', 'time']) {
    check('Input ' + type, ISU.createInput({ type }), 44);
  }
  check('Default button', ISU.createButton({ label: 'Kaydet' }), 44);
  check('Default icon button', ISU.createIconButton({ icon, ariaLabel: 'Ekle' }), 44, true);
  const sizes = { xs: 28, sm: 36, md: 44, lg: 52, xl: 60 };
  for (const [size, height] of Object.entries(sizes)) {
    const field = ISU.createInput({ size });
    const action = ISU.createButton({ size, label: 'Ara' });
    const outline = ISU.createButton({ size, label: 'Ara', variant: 'outline' });
    check('Input ' + size, field, height);
    check('Disabled input ' + size, ISU.createInput({ size, disabled: true }), height);
    check('Invalid input ' + size, ISU.createInput({ size, error: true }), height);
    check('Disabled button ' + size, ISU.createButton({ size, label: 'Ara', disabled: true }), height);
    document.body.append(action, outline);
    const font = { xs: 12, sm: 14, md: 14, lg: 16, xl: 18 }[size];
    for (const control of [field, action, outline]) {
      const style = getComputedStyle(control);
      if (style.fontSize !== font + 'px' || style.borderRadius !== getComputedStyle(field).borderRadius) {
        errors.push(size + ' inconsistent font or radius on ' + control.className);
      }
    }
    if (action.offsetWidth !== outline.offsetWidth) errors.push(size + ' border changes button width');
    field.focus();
    if (field.offsetHeight !== height || getComputedStyle(field).outlineStyle === 'none') {
      errors.push(size + ' focus outline or height');
    }
    field.blur();
    check('Select ' + size, ISU.createSelect({ size }), height);
    check('Combobox ' + size, ISU.createCombobox({ size }), height);
    const date = ISU.createDatePicker({ size });
    check('DatePicker ' + size, date, height);
    check('DateRangePicker ' + size, ISU.createDateRangePicker({ size }), height);
    const multi = document.createElement('div');
    document.body.append(multi);
    ISU.createMultiSelect(multi, { size });
    checks.push({ name: 'MultiSelect ' + size, element: multi.querySelector('.isu-multi-select-trigger'), height });

    check('Searchbar ' + size, ISU.createSearchbar({ size }), height);
    check('NumberInput ' + size, ISU.createNumberInput({ size }), height);
    check('PinInput ' + size, ISU.createPinInput({ size }), height);
    check('CopyLink ' + size, ISU.createCopyLink({ size, showOpen: true }), height);

    for (const variant of ['primary', 'secondary', 'outline', 'ghost', 'success', 'warning', 'error']) {
      check('Button ' + variant + ' ' + size, ISU.createButton({ size, variant, label: 'Kaydet' }), height);
    }
    const iconButton = ISU.createIconButton({ size, icon, ariaLabel: 'Ekle' });
    document.body.append(iconButton);
    const iconSize = { xs: 14, sm: 16, md: 20, lg: 24, xl: 28 }[size];
    checks.push({ name: 'Calendar ' + size, element: date.querySelector('.isu-date-picker-trigger svg'), height: iconSize, square: true });
    checks.push({ name: 'SVG ' + size, element: iconButton.querySelector('svg'), height: iconSize, square: true });
    check('Button loading ' + size, ISU.createButton({ size, label: 'Kaydet', loading: true }), height);
    check('Button with icon ' + size, ISU.createButton({ size, label: 'Ekle', iconLeft: icon }), height);
    check('ToggleGroup ' + size, ISU.createToggleGroup({ size, items: [{ value: 'a', label: 'A' }] }), height);
    for (const variant of ['default', 'primary', 'outline', 'ghost', 'error']) {
      check('IconButton ' + variant + ' ' + size, ISU.createIconButton({ size, variant, icon, ariaLabel: 'Ekle' }), height, true);
    }
  }

  const pagination = ISU.createPagination({ current: 4 });
  document.body.append(pagination);
  for (const element of pagination.children) checks.push({ name: element.className, element, height: 36 });

  for (const direction of ['prev', 'next']) {
    const button = document.createElement('button');
    button.className = 'isu-pagination-' + direction;
    button.textContent = direction === 'prev' ? '‹' : '›';
    check('Pagination text ' + direction, button, 36, true);
  }

  check('Skeleton button', ISU.createSkeleton({ type: 'button' }), 44);
  for (const [size, height] of Object.entries({ xs: 24, sm: 32, md: 40, lg: 48, xl: 64, '2xl': 80 })) {
    check('Avatar ' + size, ISU.createAvatar({ name: 'Ada', size }), height, true);
  }
  for (const [size, height] of Object.entries({ sm: 20, md: 28, lg: 36 })) {
    for (const variant of ['primary', 'secondary', 'success', 'warning', 'error']) {
      check('Badge ' + variant + ' ' + size, ISU.createBadge({ size, variant, text: 'Aktif' }), height);
    }
  }
  for (const [size, height] of Object.entries({ sm: 40, md: 56, lg: 64 })) {
    for (const variant of ['primary', 'secondary', 'success', 'error']) {
      check('Fab ' + variant + ' ' + size, ISU.createFab({ size, variant, icon, ariaLabel: 'Ekle' }), height, true);
    }
  }
  for (const [size, height] of Object.entries({ sm: 18, md: 22, lg: 26 })) {
    const toggle = ISU.createSwitch({ size, label: 'Aktif' });
    document.body.append(toggle);
    checks.push({ name: 'Switch ' + size, element: toggle.querySelector('.isu-switch-track'), height });
  }
  for (const removable of [false, true]) {
    check('Chip removable=' + removable, ISU.createChip({ label: 'Aktif', removable }), 28);
  }
  for (const choice of [ISU.createCheckbox(), ISU.createRadio()]) {
    document.body.append(choice);
    const element = choice.querySelector('input');
    checks.push({ name: element.type, element, height: 20, square: true });
  }

  const search = ISU.createSearchbar({ disabled: true, value: 'Ada' });
  check('Disabled search', search, 44);
  search.querySelector('button').click();
  if (!search.getValue()) errors.push('Disabled search can be cleared');
  const list = ISU.createSelect();
  list.size = 4;
  const textarea = ISU.createTextarea({ rows: 6 });
  document.body.append(list, textarea);
  for (const field of [list, textarea]) {
    if (field.offsetHeight <= 44) errors.push(field.tagName + ' collapsed to one row');
  }
  for (const theme of ['light', 'dark']) {
    document.documentElement.dataset.theme = theme;
    for (const { name, element, height, square } of checks) {
      const rect = element.getBoundingClientRect();
      if (rect.height !== height || (square && rect.width !== height)) {
        errors.push(`${theme} ${name}: ${rect.width}×${rect.height}, expected height ${height}`);
      }
    }
  }
  document.body.replaceChildren(errors.length ? errors.join('\n') : `PASS ${checks.length} controls in both themes`);
}

const chrome = process.env.CHROME_BIN || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const dir = mkdtempSync(join(tmpdir(), 'isu-controls-'));
try {
  // Keep layout checks offline and independent of the Google Fonts response.
  const css = readFileSync('dist/isu.css', 'utf8').replace(/@import\s+"https:\/\/fonts\.googleapis\.com\/[^"]+"\s*layer\(base\);/, '');
  writeFileSync(join(dir, 'isu.css'), css);
  const page = join(dir, 'index.html');
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="isu.css">
    <script src="${pathToFileURL(join(process.cwd(), 'dist/isu.js'))}"></script>
    <body><script>(${measure})();</script>`);
  const html = execFileSync(chrome, ['--headless', '--disable-background-networking', '--no-first-run',
    '--user-data-dir=' + dir, '--window-size=1440,900', '--dump-dom', pathToFileURL(page).href],
    { encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'] });
  const result = html.match(/<body>([^<]+)<\/body>/)?.[1];
  if (!result?.startsWith('PASS ')) throw new Error(result || 'Measurement failed. Check the browser bundles.');
  console.log(result);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
