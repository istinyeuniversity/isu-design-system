import { createButton } from './Button.js';
import { createDrawer, openDrawer, closeDrawer } from './Drawer.js';
import { copy, deliveryHistory, documentActions, sampleDocument } from '../../.storybook/document-example.js';

export default {
  title: 'Overlays/Dialogs/Drawer',
  id: 'components-drawer',
  argTypes: {
    side: { control: 'inline-radio', options: ['left', 'right', 'top', 'bottom'] },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'xl'] },
    onOpen: { action: 'opened' },
    onClose: { action: 'closed' },
  },
};

function trigger(label, options) {
  return createButton({ label, onClick() {
    const { onOpen, ...settings } = options;
    const drawer = createDrawer({
      footer: createButton({ label: copy('Kapat', 'Close'), onClick: () => closeDrawer(drawer) }),
      ...settings,
    });
    onOpen?.();
    openDrawer(drawer);
  } });
}

export const Right = ({ triggerLabel, title, content, ...options }) => {
  const body = document.createElement('p');
  body.textContent = content || copy('Paneli kapatmak için Escape tuşuna basın.', 'Press Escape to close the drawer.');
  return trigger(triggerLabel || copy('Paneli aç', 'Open drawer'), {
    ...options, title: title || copy('Ayrıntılar', 'Details'), content: body,
  });
};
Right.storyName = 'Default';
Right.args = {
  triggerLabel: '', title: '', content: '', side: 'right', size: 'md',
  closable: true, closeOnBackdrop: true, closeOnEscape: true,
};

function choices(options) {
  const bar = document.createElement('div');
  bar.className = 'isu-filter-toolbar-bar';
  for (const [label, settings] of options) {
    bar.append(trigger(label, { ...settings, title: label, content: copy('Panel önizlemesi', 'Drawer preview') }));
  }
  return bar;
}

export const Left = () => choices([
  [copy('Sol', 'Left'), { side: 'left' }], [copy('Sağ', 'Right'), { side: 'right' }],
  [copy('Üst', 'Top'), { side: 'top' }], [copy('Alt', 'Bottom'), { side: 'bottom' }],
]);
Left.storyName = 'Positions';

export const Large = () => choices(['sm', 'md', 'lg', 'xl'].map(size => [size.toUpperCase(), { size }]));
Large.storyName = 'Sizes';

export const DocumentDetails = () => trigger(copy('Teslimat geçmişi', 'Delivery history'), {
  title: copy('Teslimat geçmişi', 'Delivery history'), size: 'sm', content: deliveryHistory(),
});
DocumentDetails.storyName = 'Long Content';

export const NativeForm = () => {
  const host = document.createElement('div');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  host.append(createButton({
    label: copy('Personel kaydı oluştur', 'Add employee'),
    onClick() {
      const form = document.createElement('form');
      form.className = 'isu-grid';
      const fields = [
        copy('Ad', 'First name'), copy('Soyad', 'Last name'), copy('Birim', 'Unit'), copy('Görev', 'Position'),
        copy('Telefon', 'Phone'), copy('Şehir', 'City'), copy('Kampüs', 'Campus'), copy('Bina', 'Building'),
        copy('Kat', 'Floor'), copy('Oda', 'Room'),
      ];
      for (const name of fields) {
        const label = document.createElement('label');
        label.className = 'isu-form-label';
        label.textContent = name;
        const field = document.createElement('input');
        field.className = 'isu-input';
        field.required = true;
        field.name = name;
        label.append(field);
        form.append(label);
      }
      const drawer = createDrawer({ title: copy('Personel kaydı', 'Employee record'), formActions: true, content: form });
      form.onsubmit = event => {
        event.preventDefault();
        status.textContent = copy('Örnek kayıt oluşturuldu', 'Sample record created') + ' · ' + form.elements[0].value + ' ' + form.elements[1].value;
        closeDrawer(drawer);
      };
      openDrawer(drawer);
    },
  }), status);
  return host;
};
NativeForm.storyName = 'Form';

export const Bottom = () => {
  const record = sampleDocument();
  return trigger(copy('Belge ayrıntıları', 'Document details'), {
    title: record.title, side: 'bottom', size: 'xl', content: record.details, footer: documentActions(record),
  });
};
Bottom.storyName = 'Record Details';
