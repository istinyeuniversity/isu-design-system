import { placements } from '../js/behaviors/popup.js';
import { createMenu } from './Menu.js';
import { copy, sampleDocument } from '../../.storybook/document-example.js';

const ICON_EDIT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
const ICON_COPY = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const ICON_SHARE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;
const ICON_TRASH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`;

export default {
  title: 'Navigation/Menu',
  id: 'components-menu',
  argTypes: {
    placement: {
      control: { type: 'select' },
      options: Object.keys(placements),
    },
    onOpenChange: { action: 'openChange' },
  },
};

export const Default = ({ placement, onOpenChange, onAction }) => {
  const action = (label, icon, danger = false) => ({ label, icon, danger, onClick: () => onAction?.(label) });
  return createMenu({
    trigger: copy('İşlemler', 'Actions'), placement, onOpenChange,
    items: [
      action(copy('Düzenle', 'Edit'), ICON_EDIT),
      action(copy('Çoğalt', 'Duplicate'), ICON_COPY),
      action(copy('Paylaş', 'Share'), ICON_SHARE),
      { divider: true },
      action(copy('Sil', 'Delete'), ICON_TRASH, true),
    ],
  });
};
Default.args = { placement: 'bottom-start' };
Default.argTypes = { onAction: { action: 'selected' } };

export const AlignEnd = () => {
  const bar = document.createElement('div');
  bar.className = 'isu-filter-toolbar-bar';
  bar.style.justifyContent = 'center';
  bar.style.paddingBlock = '10rem';
  for (const placement of Object.keys(placements)) {
    bar.append(createMenu({
      trigger: placement, placement,
      items: [{ label: copy('Düzenle', 'Edit') }, { label: copy('Paylaş', 'Share') }],
    }));
  }
  return bar;
};
AlignEnd.storyName = 'Positions';

export const WithDisabled = () => createMenu({
  trigger: copy('Kullanıcı menüsü', 'User menu'),
  items: [
    { label: copy('Profil', 'Profile'), icon: ICON_EDIT },
    { label: copy('Ayarlar', 'Settings'), disabled: true },
    { divider: true },
    { label: copy('Çıkış yap', 'Sign out'), danger: true },
  ],
});
WithDisabled.storyName = 'Disabled';

export const SelectedAndScrollable = () => createMenu({
  trigger: copy('Dönem seç', 'Choose term'),
  items: Array.from({ length: 30 }, (_, index) => ({
    label: copy((2026 - index) + ' güz dönemi', 'Fall ' + (2026 - index)),
    selected: index === 1, disabled: index === 2,
  })),
});
SelectedAndScrollable.storyName = 'Selection & Scrolling';

function documentMenu(record, heading, placement) {
  const menu = createMenu({
    trigger: copy('Belge işlemleri', 'Document actions'), placement,
    items: [
      { type: 'label', label: heading },
      { label: copy('Önizle', 'Preview'), onClick() {
        menu.close({ returnFocus: true });
        record.preview();
      } },
      { label: record.download.textContent, onClick: () => record.download.click() },
    ],
  });
  return menu;
}

export const DocumentActions = () => {
  const record = sampleDocument();
  return documentMenu(record, record.name, 'bottom-start');
};
DocumentActions.storyName = 'Long Content';

export const OpenUpwards = () => {
  const record = sampleDocument();
  const card = document.createElement('div');
  card.className = 'isu-card isu-grid';
  const title = document.createElement('h3');
  title.className = 'isu-heading-4';
  title.textContent = record.title;
  card.append(title, record.details, documentMenu(record, record.title, 'top-start'));
  return card;
};
OpenUpwards.storyName = 'Record Actions';
