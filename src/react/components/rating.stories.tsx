import React, { useState } from 'react';
import { renderReact } from '../../../.storybook/render-react';
import { Rating, FormField } from './index.js';

export default {
  title: 'Components/Rating'
};

function BasicRatingDemo() {
  const [value, setValue] = useState(3);
  return (
    <FormField id="rating" label="Satisfaction" required>
      <Rating value={value} onChange={setValue} />
    </FormField>
  );
}

export const ReactBasic = () => renderReact(BasicRatingDemo);
ReactBasic.storyName = 'React: Basic';

