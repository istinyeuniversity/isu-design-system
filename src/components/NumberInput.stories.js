import { createNumberInput } from './Input.js';
import { fieldArgTypes, wrapField } from './story-helpers/fields.js';

export default {
  title: 'Forms/Number Input',
  id: 'components-form-elements',
  parameters: { previewWidth: 'field' },
  argTypes: fieldArgTypes,
};

const numberInputArgTypes = {
  fieldLabel: { control: 'text' },
  value: { control: 'number' },
  min: { control: 'number' },
  max: { control: 'number' },
  step: { control: 'number' },
  precision: { control: 'number' },
  size: { control: { type: 'select' }, options: ['sm', 'md', 'lg'] },
  width: { control: 'text' },
  placeholder: { control: 'text' },
  ariaLabel: { control: 'text' },
  disabled: { control: 'boolean' },
  required: { control: 'boolean' },
  error: { table: { disable: true } },
};

const NumberInputTemplate = ({ fieldLabel, ...args }) =>
  wrapField(fieldLabel, createNumberInput(args));

export const NumberInput_Credits = NumberInputTemplate.bind({});
NumberInput_Credits.storyName = 'NumberInput — credits (1-6)';
NumberInput_Credits.args = {
  fieldLabel: 'Kredi sayısı',
  value: 3,
  min: 1,
  max: 6,
  step: 1,
  size: 'md',
  ariaLabel: 'Kredi sayısı',
  disabled: false,
  required: false,
};
NumberInput_Credits.argTypes = numberInputArgTypes;

export const NumberInput_RetakeCount = NumberInputTemplate.bind({});
NumberInput_RetakeCount.storyName = 'NumberInput — retake count (0-5)';
NumberInput_RetakeCount.args = {
  fieldLabel: 'Ders tekrarı (devam)',
  value: 0,
  min: 0,
  max: 5,
  step: 1,
  size: 'md',
  ariaLabel: 'Ders tekrarı sayısı',
  disabled: false,
  required: false,
};
NumberInput_RetakeCount.argTypes = numberInputArgTypes;

export const NumberInput_Tuition = NumberInputTemplate.bind({});
NumberInput_Tuition.storyName = 'NumberInput — tuition (large, step:500)';
NumberInput_Tuition.args = {
  fieldLabel: 'Eğitim ücreti (TL)',
  value: 145000,
  min: 0,
  step: 500,
  size: 'lg',
  width: '12rem',
  ariaLabel: 'Eğitim ücreti',
  disabled: false,
  required: false,
};
NumberInput_Tuition.argTypes = numberInputArgTypes;

export const NumberInput_Decimal = NumberInputTemplate.bind({});
NumberInput_Decimal.storyName = 'NumberInput — decimal (GPA, precision:2)';
NumberInput_Decimal.args = {
  fieldLabel: 'GANO',
  value: 3.42,
  min: 0,
  max: 4,
  step: 0.01,
  precision: 2,
  size: 'md',
  ariaLabel: 'GANO',
  disabled: false,
  required: false,
};
NumberInput_Decimal.argTypes = numberInputArgTypes;

export const NumberInput_Sizes = () => {
  const box = document.createElement('div');
  box.style.cssText = 'display: flex; flex-direction: column; gap: 0.75rem;';
  box.appendChild(wrapField('sm', createNumberInput({ value: 1, min: 0, max: 10, size: 'sm' })));
  box.appendChild(wrapField('md', createNumberInput({ value: 1, min: 0, max: 10, size: 'md' })));
  box.appendChild(wrapField('lg', createNumberInput({ value: 1, min: 0, max: 10, size: 'lg' })));
  return box;
};
NumberInput_Sizes.storyName = 'NumberInput — sizes';
NumberInput_Sizes.parameters = { controls: { hideNoControlsWarning: true } };
