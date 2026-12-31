import { overview } from '../../.storybook/overview.js';
import { currentLocale } from '../js/config.js';
import { createSelect } from './Input.js';
import { createCombobox } from './Combobox.js';
import { createMultiSelect } from './MultiSelect.js';
import { createDualListbox } from './DualListbox.js';

export default {
  title: 'Forms/Selection/Overview',
  parameters: { controls: { disable: true } },
};

export const Overview = () => {
  const en = currentLocale('tr') === 'en';
  const options = ['Ada Yılmaz', 'Seda Kaya', 'Emre Can'].map(label => ({ label, value: label }));
  const select = createSelect({ options });
  select.setAttribute('aria-label', en ? 'Manager' : 'Yönetici');
  const multi = document.createElement('div');
  multi.setAttribute('aria-label', en ? 'Reviewers' : 'Değerlendiriciler');
  createMultiSelect(multi, { options, selectedValues: [options[0].value] });

  return overview(en ? 'Choosing people from a list' : 'Listeden kişi seçimi', [
    {
      name: 'Select', story: 'components-form-elements--select', demo: select,
      hint: en ? 'Choose one manager from a short list.' : 'Kısa bir listeden tek yönetici seçin.',
    },
    {
      name: 'Combobox', story: 'components-combobox--local',
      hint: en ? 'Find one person by typing their name.' : 'İsim yazarak bir kişi bulun.',
      demo: createCombobox({ options, ariaLabel: en ? 'Assignee' : 'Sorumlu', placeholder: en ? 'Search by name' : 'İsim ara' }),
    },
    {
      name: 'Multi Select', story: 'components-multi-select--filter', demo: multi,
      hint: en ? 'Select several reviewers in one field.' : 'Tek alanda birden fazla değerlendirici seçin.',
    },
    {
      name: 'Dual Listbox', story: 'components-duallistbox--default',
      hint: en ? 'Compare available staff and team members side by side.' : 'Personel listesini ve ekip üyelerini birlikte inceleyin.',
      demo: createDualListbox({ items: options.map(({ label, value }) => ({ id: value, label })), value: [options[0].value] }),
    },
  ]);
};
