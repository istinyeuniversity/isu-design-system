import { createDualListbox } from './DualListbox.js';

export default {
  title: 'Forms/DualListbox',
  id: 'components-duallistbox',
  render: args => createDualListbox(args),
};

const items = [
  { id: 1, label: 'Ayşe Yılmaz', description: 'Bilgi İşlem' },
  { id: 2, label: 'Deniz Örnek', description: 'Mali İşler' },
  { id: 3, label: 'Ece Demir', description: 'Satın Alma' },
  { id: 4, label: 'Cem Şahin', description: 'Proje koordinatörü', disabled: true },
];
export const Default = { args: { items, value: [2, 4], name: 'team', sourceLabel: 'Personel', targetLabel: 'Proje ekibi' } };
export const Empty = { args: { items: [] } };
export const Disabled = { args: { ...Default.args, disabled: true } };
