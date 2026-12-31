import { currentLocale } from '../src/js/config.js';
import { createButton } from '../src/components/Button.js';
import { createDescriptionList } from '../src/components/DescriptionList.js';
import { createBadge } from '../src/components/Feedback.js';
import { createModal, openModal, closeModal } from '../src/components/Modal.js';

export const copy = (tr, en) => currentLocale('tr') === 'en' ? en : tr;

export function documentName(number) {
  return copy('BAP_2026_Laboratuvar_Malzemeleri_Teslim_Tutanagi_',
    'BAP_2026_Laboratory_Supplies_Delivery_Record_') + number + '.txt';
}

// The preview and download use the same local sample. No file service is needed.
export function sampleDocument() {
  const title = copy('Laboratuvar teslim tutanağı', 'Laboratory delivery record');
  const name = documentName(14785236);
  const office = copy('Satın Alma', 'Purchasing');
  const author = 'Deniz Akar';
  const date = copy('28 Aralık 2026', '28 December 2026');
  const text = [title, name, date, office, author, '',
    copy('B-204 laboratuvarına 12 kutu numune tüpü ve 3 pipet teslim edildi.',
      '12 boxes of sample tubes and 3 pipettes were delivered to lab B-204.'),
    copy('Teslim alan', 'Received by') + ' · Ece Demir',
  ].join('\n');
  const download = document.createElement('a');
  download.className = 'isu-button isu-button-primary isu-button-md';
  download.textContent = copy('İndir', 'Download');
  download.download = name;
  download.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);

  const file = document.createElement('span');
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('width', '16');
  icon.setAttribute('height', '16');
  icon.setAttribute('aria-hidden', 'true');
  icon.style.display = 'inline';
  const path = document.createElementNS(icon.namespaceURI, 'path');
  path.setAttribute('d', 'M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8 M8 16h8');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.5');
  icon.append(path);
  file.append(icon, ' ', name);

  const details = createDescriptionList({
    ariaLabel: title,
    items: [
      { label: copy('Dosya adı', 'File name'), value: file },
      { label: copy('Tür ve boyut', 'Type and size'), value: 'TXT · ' + new Blob([text]).size + ' B' },
      { label: copy('Yükleyen', 'Uploaded by'), value: author },
      { label: copy('Yüklenme tarihi', 'Uploaded on'), value: date },
      { label: copy('Birim', 'Unit'), value: office },
      { label: copy('Durum', 'Status'), value: createBadge({ text: copy('Teslim edildi', 'Delivered'), variant: 'success' }) },
    ],
  });

  function preview() {
    const content = document.createElement('p');
    content.className = 'isu-body';
    content.style.whiteSpace = 'pre-line';
    content.textContent = text;
    const modal = createModal({
      title: copy('Belge önizlemesi', 'Document preview'), content,
      footer: createButton({ label: copy('Kapat', 'Close'), onClick: () => closeModal(modal) }),
    });
    openModal(modal);
  }

  return { name, title, details, download, preview };
}

export function documentActions(record) {
  return [
    createButton({ label: copy('Önizle', 'Preview'), variant: 'outline', onClick: record.preview }),
    record.download,
  ];
}

// Keep the unbroken filename and enough rows to exercise scrolling independently.
export function deliveryHistory() {
  const list = document.createElement('ol');
  list.className = 'isu-form-grid';
  for (let i = 1; i <= 16; i++) {
    const item = document.createElement('li');
    item.className = 'isu-body';
    item.textContent = copy('Teslimat', 'Delivery') + ' ' + i + ' · ' + documentName(14785235 + i);
    list.append(item);
  }
  return list;
}
