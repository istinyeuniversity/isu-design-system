import { field } from './story-helpers/fields.js';

export default {
  title: 'Layout/Forms/Form Grid',
  id: 'components-layout',
};

export const FormGrid = ({ columns }) => {
  const form = document.createElement('form');
  form.className = 'isu-form-grid isu-form-grid-' + columns;
  form.append(
    field('Ad soyad', 'Adınızı ve soyadınızı yazın'),
    field('Fakülte', 'Fakülte adı'),
    field('Bölüm', 'Bölüm adı'),
    field('Öğrenci numarası', 'Öğrenci numaranızı yazın'),
    field('E-posta', 'Üniversite e-posta adresi'),
    field('Telefon', 'Telefon numarası'),
  );
  return form;
};
FormGrid.args = { columns: 3 };
FormGrid.argTypes = { columns: { control: 'inline-radio', options: [2, 3, 4] } };
