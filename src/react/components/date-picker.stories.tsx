import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { DatePicker, FormField } from './index.js';

export default {
  title: 'React/Form/DatePicker'
};

const renderReact = (node: React.ReactElement): HTMLElement => {
  const container = document.createElement('div');
  const root = ReactDOM.createRoot(container);
  root.render(node);
  return container;
};

export const BasicDatePicker = () => {
  const [value, setValue] = useState('');
  return renderReact(
    <FormField id="date" label="Date">
      <DatePicker id="date" value={value} onChange={setValue} />
    </FormField>
  );
};

