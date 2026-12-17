import React, { useState } from 'react';
import { renderReact } from '../../../.storybook/render-react';
import { TextInput, FormField } from './index.js';

export default {
  title: 'Components/Form Elements'
};

export const ReactTextInput = () =>
  renderReact(() => (
    <FormField
      id="story-text"
      label="Text input"
      description="Basic controlled text input"
      descriptionId="story-text-description"
      required
    >
      <TextInput
        id="story-text"
        defaultValue="Initial value"
        aria-describedby="story-text-description"
      />
    </FormField>
  ));

function ErrorStateDemo() {
  const [value, setValue] = useState('');
  const hasError = value.trim() === '';
  return (
    <FormField
      id="story-text-error"
      label="Required text"
      description="This field is required"
      descriptionId="story-text-error-description"
      error={hasError ? 'Value is required' : undefined}
      errorId="story-text-error-message"
      required
    >
      <TextInput
        id="story-text-error"
        value={value}
        onChange={setValue}
        required
        aria-invalid={hasError || undefined}
        aria-describedby="story-text-error-description story-text-error-message"
      />
    </FormField>
  );
}

ReactTextInput.storyName = 'React: Text Input';

export const ReactTextInputError = () => renderReact(ErrorStateDemo);
ReactTextInputError.storyName = 'React: Text Input Error';

