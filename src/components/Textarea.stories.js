import { createTextarea } from './Input.js';
import { fieldArgTypes } from './story-helpers/fields.js';

export default {
  title: 'Forms/Textarea',
  id: 'components-form-elements',
  parameters: { previewWidth: 'textarea' },
  argTypes: fieldArgTypes,
};

const TextareaTemplate = ({ placeholder, value, disabled, rows }) => {
  return createTextarea({ placeholder, value, disabled, rows });
};

export const Textarea = TextareaTemplate.bind({});
Textarea.args = {
  placeholder: 'Enter your message...',
  value: '',
  disabled: false,
  rows: 4,
};

export const DisabledTextarea = TextareaTemplate.bind({});
DisabledTextarea.args = {
  placeholder: 'Disabled textarea',
  value: 'This textarea is disabled',
  disabled: true,
  rows: 4,
};
