import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { TextInput, FormField } from './index.js';

export default {
  title: 'React/Form/TextInput'
};

const renderReact = (node: React.ReactElement): HTMLElement => {
  const container = document.createElement('div');
  const root = ReactDOM.createRoot(container);
  root.render(node);
  return container;
};

export const Basic = () =>
  renderReact(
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
  );

export const ErrorState = () => {
  const [value, setValue] = useState('');
  const hasError = value.trim() === '';
  return renderReact(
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
};

