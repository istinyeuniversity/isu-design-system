import React from 'react';
import { renderReact } from '../../../.storybook/render-react';
import { Button, EmptyState } from './index.js';

export default {
  title: 'Components/EmptyState'
};

export const ReactEmptyState = () =>
  renderReact(() => (
    <EmptyState
      title="No records"
      description="Start by creating your first item."
      actions={<Button variant="primary">Create</Button>}
    />
  ));
ReactEmptyState.storyName = 'React: Empty State';
