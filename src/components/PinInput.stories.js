import { controlSizes } from '../js/control-size.js';
import { createPinInput } from './Input.js';
import { fieldArgTypes, wrapField } from './story-helpers/fields.js';

export default {
  title: 'Forms/PIN Input',
  id: 'components-form-elements',
  parameters: { previewWidth: 'field' },
  argTypes: fieldArgTypes,
};

const pinInputArgTypes = {
  fieldLabel: { control: 'text' },
  length: { control: { type: 'number', min: 2, max: 12 } },
  value: { control: 'text' },
  type: { control: { type: 'select' }, options: ['numeric', 'alphanumeric'] },
  mask: { control: 'boolean' },
  size: { control: { type: 'select' }, options: controlSizes },
  disabled: { control: 'boolean' },
  autoFocus: { control: 'boolean' },
  ariaLabel: { control: 'text' },
  required: { table: { disable: true } },
  error: { table: { disable: true } },
};

const PinInputTemplate = ({ fieldLabel, ...args }) =>
  wrapField(fieldLabel, createPinInput(args));

export const PinInput_OBS = PinInputTemplate.bind({});
PinInput_OBS.storyName = 'PinInput — OBS 2FA (6 digits)';
PinInput_OBS.args = {
  fieldLabel: 'OBS 2FA kodu',
  length: 6,
  type: 'numeric',
  mask: false,
  size: 'md',
  autoFocus: false,
  disabled: false,
  ariaLabel: 'OBS giriş doğrulama kodu',
};
PinInput_OBS.argTypes = pinInputArgTypes;

export const PinInput_EmailVerify = PinInputTemplate.bind({});
PinInput_EmailVerify.storyName = 'PinInput — email verification (4 digits)';
PinInput_EmailVerify.args = {
  fieldLabel: 'E-posta doğrulama',
  length: 4,
  type: 'numeric',
  mask: false,
  size: 'md',
  autoFocus: false,
  disabled: false,
  ariaLabel: 'E-posta doğrulama kodu',
};
PinInput_EmailVerify.argTypes = pinInputArgTypes;

export const PinInput_Masked = PinInputTemplate.bind({});
PinInput_Masked.storyName = 'PinInput — masked';
PinInput_Masked.args = {
  fieldLabel: 'Güvenlik PIN\'i',
  length: 6,
  type: 'numeric',
  mask: true,
  size: 'md',
  autoFocus: false,
  disabled: false,
  ariaLabel: 'Güvenlik PIN',
};
PinInput_Masked.argTypes = pinInputArgTypes;

export const PinInput_Alphanumeric = PinInputTemplate.bind({});
PinInput_Alphanumeric.storyName = 'PinInput — alphanumeric';
PinInput_Alphanumeric.args = {
  fieldLabel: 'Lisans aktivasyon kodu',
  length: 6,
  type: 'alphanumeric',
  mask: false,
  size: 'md',
  autoFocus: false,
  disabled: false,
  ariaLabel: 'Lisans kodu',
};
PinInput_Alphanumeric.argTypes = pinInputArgTypes;

export const PinInput_Prefilled = PinInputTemplate.bind({});
PinInput_Prefilled.storyName = 'PinInput — prefilled value';
PinInput_Prefilled.args = {
  fieldLabel: 'Önceden dolu',
  length: 6,
  type: 'numeric',
  mask: false,
  size: 'md',
  value: '482931',
  autoFocus: false,
  disabled: false,
  ariaLabel: 'Doğrulama kodu',
};
PinInput_Prefilled.argTypes = pinInputArgTypes;
