import { createChip } from './Chip.js';

export default {
  title: 'Actions/Chip',
  id: 'components-chip',
  argTypes: {
    label: { control: 'text' },
    selected: { control: 'boolean' },
    removable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

const row = (...chips) => {
  const wrap = document.createElement('div');
  wrap.className = 'isu-flex gap-2 flex-wrap';
  wrap.append(...chips);
  return wrap;
};

export const Default = (args) => createChip(args);
Default.args = { label: 'Yazılım', selected: true, removable: false, disabled: false };

export const Selectable = () => row(
  createChip({ label: 'Yazılım', selected: true }),
  createChip({ label: 'Altyapı' }),
  createChip({ label: 'Eğitim' }),
  createChip({ label: 'Kapalı', disabled: true }),
);

export const Removable = () => row(
  createChip({ label: 'Ayşe Yılmaz', removable: true }),
  createChip({ label: 'Bilgi İşlem', removable: true }),
  createChip({ label: 'Kütüphane', removable: true }),
);
