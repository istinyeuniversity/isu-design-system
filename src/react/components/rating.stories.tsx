import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Rating, FormField } from './index.js';

export default {
  title: 'React/Form/Rating'
};

const renderReact = (node: React.ReactElement): HTMLElement => {
  const container = document.createElement('div');
  const root = ReactDOM.createRoot(container);
  root.render(node);
  return container;
};

export const BasicRating = () => {
  const [value, setValue] = useState(3);
  return renderReact(
    <FormField id="rating" label="Satisfaction" required>
      <Rating value={value} onChange={setValue} />
    </FormField>
  );
};

