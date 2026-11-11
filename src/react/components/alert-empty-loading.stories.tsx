import React from 'react';
import ReactDOM from 'react-dom/client';
import { Alert, EmptyState, LoadingState, Button } from './index.js';

export default {
  title: 'React/Feedback/States'
};

const renderReact = (node: React.ReactElement): HTMLElement => {
  const container = document.createElement('div');
  const root = ReactDOM.createRoot(container);
  root.render(node);
  return container;
};

export const AlertVariants = () =>
  renderReact(
    <div className="isu-flex isu-flex-col gap-4">
      <Alert type="success" title="Success" description="Operation completed." />
      <Alert type="error" title="Error" description="Something went wrong." />
    </div>
  );

export const EmptyAndLoading = () =>
  renderReact(
    <div className="isu-flex isu-flex-col gap-8">
      <EmptyState
        title="No records"
        description="Start by creating your first item."
        actions={<Button variant="primary">Create</Button>}
      />
      <LoadingState text="Loading data..." />
    </div>
  );

