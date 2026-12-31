import { createButton } from './Button.js';
import { createModal, openModal, closeModal, confirmModal } from './Modal.js';
import { copy, deliveryHistory, documentActions, documentName, sampleDocument } from '../../.storybook/document-example.js';

export default {
  title: 'Overlays/Dialogs/Modal',
  id: 'components-modal',
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg', 'xl', 'full'] },
    onOpen: { action: 'opened' },
    onClose: { action: 'closed' },
  },
};

function trigger(label, { onOpen, content, ...settings }) {
  return createButton({ label, onClick() {
    const body = document.createElement('p');
    if (typeof content === 'string') body.textContent = content;
    const modal = createModal({
      content: content instanceof Element ? content : body,
      footer: createButton({ label: copy('Kapat', 'Close'), onClick: () => closeModal(modal) }),
      ...settings,
    });
    onOpen?.();
    openModal(modal);
  } });
}

export const Default = ({ triggerLabel, title, content, ...settings }) => trigger(
  triggerLabel || copy('Pencereyi aç', 'Open modal'), {
    ...settings,
    title: title || copy('Bilgilendirme', 'Notice'),
    content: content || copy('Oturumunuz 5 dakika sonra sona erecek.', 'Your session will expire in 5 minutes.'),
  },
);
Default.args = {
  triggerLabel: '', title: '', description: '', content: '', size: 'md',
  closable: true, closeOnBackdrop: true, closeOnEscape: true,
};

export const Small = () => {
  const bar = document.createElement('div');
  bar.className = 'isu-filter-toolbar-bar';
  for (const size of ['sm', 'md', 'lg', 'xl', 'full']) {
    const label = size === 'full' ? copy('Tam ekran', 'Full screen') : size.toUpperCase();
    bar.append(trigger(label, { title: label, size, content: copy('Pencere önizlemesi', 'Modal preview') }));
  }
  return bar;
};
Small.storyName = 'Sizes';

export const DocumentReview = () => {
  return trigger(copy('Teslimat geçmişi', 'Delivery history'), {
    title: documentName(14785236), description: copy('Satın Alma · Teslimat geçmişi', 'Purchasing · Delivery history'),
    content: deliveryHistory(), size: 'sm',
  });
};
DocumentReview.storyName = 'Long Content';

export const NonDismissible = () => trigger(copy('Duyuruyu aç', 'Open announcement'), {
  title: copy('Planlı bakım', 'Scheduled maintenance'),
  content: copy('Bu pencereyi yalnızca Kapat düğmesiyle kapatabilirsiniz.', 'Only the Close button dismisses this dialog.'),
  closable: false, closeOnBackdrop: false, closeOnEscape: false,
});

export const Confirm = ({ triggerLabel, title, message, confirmLabel, cancelLabel, variant, onConfirm, onCancel }) => createButton({
  label: triggerLabel || copy('Kaydı sil', 'Delete record'), variant,
  async onClick() {
    const body = document.createElement('p');
    body.textContent = message || copy('Bu işlem geri alınamaz.', 'This action cannot be undone.');
    const ok = await confirmModal({
      title: title || copy('Kayıt silinsin mi?', 'Delete this record?'),
      message: body.innerHTML, variant,
      confirmLabel: confirmLabel || copy('Sil', 'Delete'),
      cancelLabel: cancelLabel || copy('Vazgeç', 'Cancel'),
    });
    if (ok) onConfirm?.();
    else onCancel?.();
  },
});
Confirm.args = { triggerLabel: '', title: '', message: '', confirmLabel: '', cancelLabel: '', variant: 'error' };
Confirm.argTypes = {
  variant: { control: 'select', options: ['primary', 'secondary', 'success', 'warning', 'error'] },
  onConfirm: { action: 'confirmed' },
  onCancel: { action: 'cancelled' },
};

export const Form = () => {
  const host = document.createElement('div');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  host.append(createButton({
    label: copy('E-posta adresini düzenle', 'Edit email'),
    onClick() {
      const form = document.createElement('form');
      const label = document.createElement('label');
      label.className = 'isu-form-label';
      label.textContent = copy('Kurumsal e-posta', 'Work email');
      const field = document.createElement('input');
      field.type = 'email';
      field.required = true;
      field.className = 'isu-input';
      field.value = status.textContent;
      label.append(field);
      form.append(label);
      const save = createButton({ label: copy('Kaydet', 'Save'), type: 'submit' });
      form.id = 'isu-story-email-form';
      save.setAttribute('form', form.id);
      const modal = createModal({
        title: copy('İletişim bilgileri', 'Contact information'), content: form,
        footer: [createButton({ label: copy('Vazgeç', 'Cancel'), variant: 'outline', onClick: () => closeModal(modal) }), save],
      });
      form.onsubmit = event => {
        event.preventDefault();
        status.textContent = field.value;
        closeModal(modal);
      };
      openModal(modal);
    },
  }), status);
  return host;
};

export const Large = () => {
  const record = sampleDocument();
  return trigger(copy('Belge ayrıntıları', 'Document details'), {
    title: record.title, size: 'lg', content: record.details, footer: documentActions(record),
  });
};
Large.storyName = 'Record Details';
