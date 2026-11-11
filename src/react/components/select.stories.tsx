import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { FormField, Select, MultiSelect } from './index.js';

export default {
  title: 'React/Form/Select'
};

const renderReact = (node: React.ReactElement): HTMLElement => {
  const container = document.createElement('div');
  const root = ReactDOM.createRoot(container);
  root.render(node);
  return container;
};

const options = [
  { value: 'tr', label: 'Türkiye' },
  { value: 'de', label: 'Almanya' },
  { value: 'us', label: 'ABD' }
];

export const SingleSelect = () => {
  const [value, setValue] = useState('tr');
  return renderReact(
    <FormField id="country" label="Country" required>
      <Select
        id="country"
        value={value}
        onChange={setValue}
        options={options}
        required
      />
    </FormField>
  );
};

export const MultiSelectStory = () => {
  const [value, setValue] = useState<string[]>(['tr']);
  return renderReact(
    <FormField id="langs" label="Languages">
      <MultiSelect
        id="langs"
        value={value}
        onChange={setValue}
        options={options}
      />
    </FormField>
  );
};

