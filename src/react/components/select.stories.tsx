import React, { useState } from 'react';
import { renderReact } from '../../../.storybook/render-react';
import { FormField, Select } from './index.js';

export default {
  title: 'Components/Form Elements'
};

const options = [
  { value: 'tr', label: 'Türkiye' },
  { value: 'de', label: 'Almanya' },
  { value: 'us', label: 'ABD' }
];

function SingleSelectDemo() {
  const [value, setValue] = useState('tr');
  return (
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
}

export const ReactSelect = () => renderReact(SingleSelectDemo);
ReactSelect.storyName = 'React: Select';
