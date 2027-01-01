// Exercise the real Storybook examples inside a resizable, same-origin frame.
import { configure } from '../src/js/config.js';
import { TeamAssignment } from '../src/components/DualListbox.stories.js';
import { DateRange } from '../src/components/FilterToolbar.stories.js';
import { ViewAllLink } from '../src/components/NotificationMenu.stories.js';
import { SaveFeedback } from '../src/components/EditableTable.stories.js';
import { CustomFolderIcons } from '../src/components/TreeTable.stories.js';
import { RowContextMenu } from '../src/components/DataTable.stories.js';
import { CustomValidation } from '../src/components/FileUpload.stories.js';

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function mount(story) {
  const root = story();
  document.body.replaceChildren(root);
  check(document.documentElement.scrollWidth <= innerWidth, story.name + ' page overflow');
  return root;
}

function input(field, value) {
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

function key(target, key, shiftKey = false) {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }));
}

function exercise(locale) {
  const team = mount(TeamAssignment);
  const [source, target] = team.querySelectorAll('input[type=search]');
  input(source, 'a');
  input(target, 'den');
  const member = team.querySelector('fieldset:last-of-type input[type=checkbox]');
  member.click();
  const unit = team.querySelector('select');
  unit.selectedIndex = 1;
  unit.dispatchEvent(new Event('change'));
  check(member.isConnected && member.checked && source.value === 'a' && target.value === 'den', 'team selection');
  team.querySelector('fieldset:last-of-type button').click();
  check(document.activeElement === target && !source.value && target.value === 'den', 'team reset');

  const bar = mount(DateRange);
  const toggle = bar.querySelector('[aria-expanded]');
  toggle.click();
  const end = bar.querySelectorAll('input[type=date]')[1];
  input(end, '2026-12-20');
  toggle.click();
  check(toggle.ariaExpanded === 'true' && document.activeElement === end && bar.getValues().to === '2026-12-20', 'date guard');
  const display = new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
  const date = display.format(new Date('2026-12-20'));
  check(bar.textContent.includes(date) && bar.querySelectorAll('.isu-chip-remove')[1].ariaLabel.includes(date), 'date tag');
  bar.querySelector('.isu-filter-toolbar-tags > button:last-child').click();
  toggle.click();
  check(toggle.ariaExpanded === 'false' && !bar.getValues().from && !bar.getValues().to, 'clear dates');

  const notifications = mount(ViewAllLink);
  notifications.open();
  const link = notifications.querySelector('a[href="#notifications"]');
  check(link?.textContent === (locale === 'tr' ? 'Tümünü gör' : 'View all'), 'notification link');
  const rect = link.getBoundingClientRect();
  check(rect.width && rect.left >= 0 && rect.right <= innerWidth, 'notification clipping');
  for (const [type, options] of [
    ['contextmenu', { button: 2 }], ['auxclick', { button: 1 }],
    ['click', { ctrlKey: true }], ['click', { metaKey: true }],
  ]) {
    // Observe cancellation before suppressing actual navigation in the test frame.
    let native = false;
    const observe = event => {
      native = !event.defaultPrevented;
      event.preventDefault();
    };
    document.addEventListener(type, observe, { once: true });
    link.dispatchEvent(new MouseEvent(type, { ...options, bubbles: true, cancelable: true }));
    document.removeEventListener(type, observe);
    check(native && !link.closest('[role=dialog]').hidden, 'native notification action ' + type);
  }
  notifications.close();

  const edit = mount(SaveFeedback);
  edit.addRow({ name: 'X'.repeat(81) });
  const invalid = edit.querySelector('tbody tr:last-child input');
  check(invalid.maxLength === 80 && !edit.save() && document.activeElement === invalid, 'editor limit');
  edit.removeRow(1);
  edit.cancel();
  check(edit.querySelector('input').maxLength === 80 && edit.save() &&
    edit.querySelector('[role=status]').textContent.includes('1'), 'editor reset');

  const tree = mount(CustomFolderIcons);
  const line = tree.querySelector('.isu-tree-table-line');
  const button = line.querySelector('button');
  line.querySelector('svg').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  check(button.ariaExpanded === 'true' && document.activeElement === button, 'folder action');
  key(button, 'ArrowRight');
  check(document.activeElement === tree.querySelector('tbody tr:last-child'), 'tree child');
  key(document.activeElement, 'ArrowLeft');
  check(document.activeElement === button, 'tree parent');
  line.lastElementChild.click();
  check(button.ariaExpanded === 'false' && line.querySelectorAll('button').length === 1, 'label action');

  const table = mount(RowContextMenu);
  const trigger = table.querySelector('tbody button');
  for (const keyboard of [false, true]) {
    if (keyboard) key(trigger, 'F10', true);
    else table.querySelector('tbody td').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    check(table.querySelector('.isu-menu.is-open')?.textContent.includes('Ada'), 'row menu');
    key(document.activeElement, 'Escape');
    check(document.activeElement === trigger && !table.querySelector('.isu-menu.is-open'), 'menu focus');
  }

  const upload = mount(CustomValidation);
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(new File([], 'empty.pdf'));
  dataTransfer.items.add(new File([new Uint8Array(5 * 1024 ** 2 + 1)], 'big.pdf'));
  for (const name of ['a.pdf', 'a.pdf', 'bad.jpg', 'b.pdf', 'c.pdf', 'd.pdf', 'e.pdf', 'f.pdf']) {
    dataTransfer.items.add(new File(['x'], name));
  }
  upload.querySelector('[role=button]').dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true }));
  check(upload.getFiles().map(file => file.name).join() === 'a.pdf,b.pdf,c.pdf,d.pdf,e.pdf', 'accepted files');
  upload.removeFile(upload.getFiles()[0]);
  check(upload.querySelector(':scope > [role=alert]').childElementCount === 5 &&
    upload.querySelector('input[type=file]').files.length === 4, 'batch errors and native file list');
}

window.runIntegrationChecks = () => {
  // Resolve the story's fragment link as it would on an HTTP page, without a server.
  const base = document.createElement('base');
  base.href = 'https://example.invalid/';
  document.head.append(base);
  let count = 0;
  for (const width of [320, 375, 768, 1024, 1440]) {
    frameElement.width = width;
    for (const theme of ['light', 'dark']) {
      document.documentElement.dataset.theme = theme;
      for (const locale of ['tr', 'en']) {
        configure({ locale });
        document.documentElement.lang = locale;
        try {
          check(innerWidth === width, 'frame width');
          exercise(locale);
          count++;
        } catch (error) {
          return [width, theme, locale, error.message].join(' ');
        }
      }
    }
  }
  return 'PASS ' + count + ' integration scenarios';
};
