import { controlSizes } from '../js/control-size.js';
import { createTextarea } from './Input.js';
import { fieldArgTypes } from './story-helpers/fields.js';

export default {
  title: 'Forms/Inputs/Textarea',
  id: 'components-form-elements',
  parameters: { previewWidth: 'textarea' },
  argTypes: { ...fieldArgTypes, size: { control: 'select', options: controlSizes } },
};

const TextareaTemplate = (args) => createTextarea(args);

export const Textarea = TextareaTemplate.bind({});
Textarea.storyName = 'Default';
Textarea.args = {
  placeholder: 'Enter your message...',
  value: '',
  disabled: false,
  rows: 4,
};

export const DisabledTextarea = TextareaTemplate.bind({});
DisabledTextarea.storyName = 'Disabled';
DisabledTextarea.args = {
  placeholder: 'Disabled textarea',
  value: 'This textarea is disabled',
  disabled: true,
  rows: 4,
};
