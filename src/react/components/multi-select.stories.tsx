import React, { useState } from 'react';
import { renderReact } from '../../../.storybook/render-react';
import { FormField, MultiSelect } from './index.js';

export default {
  title: 'Components/Multi Select'
};

const options = [
  { value: 'tr', label: 'Türkiye' },
  { value: 'de', label: 'Almanya' },
  { value: 'us', label: 'ABD' }
];

function MultiSelectDemo() {
  const [value, setValue] = useState<string[]>(['tr']);
  return (
    <FormField id="langs" label="Languages">
      <MultiSelect
        id="langs"
        value={value}
        onChange={setValue}
        options={options}
      />
    </FormField>
  );
}

export const ReactMultiSelect = () => renderReact(MultiSelectDemo);
ReactMultiSelect.storyName = 'React: Multi Select';
