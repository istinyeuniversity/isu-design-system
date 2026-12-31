import { createRadio } from './Input.js';
import { fieldArgTypes } from './story-helpers/fields.js';

export default {
  title: 'Forms/Selection/Radio',
  id: 'components-form-elements',
  parameters: { previewWidth: 'field' },
  argTypes: fieldArgTypes,
};

const RadioTemplate = ({ label, checked, disabled, name, value }) => {
  return createRadio({ label, checked, disabled, name, value });
};

export const RadioGroup = () => {
  const container = document.createElement('div');
  container.className = 'space-y-3';

  const radios = [
    createRadio({ label: 'Option 1', name: 'radio-example', value: '1', checked: true }),
    createRadio({ label: 'Option 2', name: 'radio-example', value: '2' }),
    createRadio({ label: 'Option 3', name: 'radio-example', value: '3' })
  ];

  radios.forEach(radio => container.appendChild(radio));
  return container;
};

export const DisabledRadio = RadioTemplate.bind({});
DisabledRadio.storyName = 'Disabled';
DisabledRadio.args = {
  label: 'Disabled option',
  checked: false,
  disabled: true,
  name: 'disabled-radio',
  value: 'disabled',
};
RadioGroup.storyName = 'Default';
