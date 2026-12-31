import { controlSizes } from '../js/control-size.js';
import { createSearchbar } from './Searchbar.js';

export default {
  title: 'Forms/Search & Filters/Search Bar',
  id: 'components-searchbar',
  argTypes: {
    placeholder: { control: 'text' },
    value: { control: 'text' },
    size: {
      control: { type: 'inline-radio' },
      options: controlSizes,
    },
    disabled: { control: 'boolean' },
    debounce: { control: { type: 'number', min: 0, step: 50 } },
    onSearch: { action: 'search' },
    onInput: { action: 'input' },
    onClear: { action: 'clear' },
    onSubmit: { action: 'submit' },
  },
  parameters: {
    previewWidth: 'search',
    docs: {
      description: {
        component:
          'Search input with leading icon and auto-hiding clear button. Emits `onSearch` on every keystroke (optionally debounced) and `onSubmit` on Enter.',
      },
    },
  },
};

const Template = (args) => createSearchbar(args);

export const Default = Template.bind({});
Default.args = {
  placeholder: 'Search courses, instructors, students…',
  value: '',
  size: 'md',
  disabled: false,
  debounce: 0,
};

export const Debounced = Template.bind({});
Debounced.args = {
  placeholder: 'Debounced by 300ms',
  size: 'md',
  debounce: 300,
};

export const Small = Template.bind({});
Small.args = {
  placeholder: 'Small search',
  size: 'sm',
};

export const Large = Template.bind({});
Large.args = {
  placeholder: 'Large search',
  size: 'lg',
};
