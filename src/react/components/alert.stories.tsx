import React from 'react';
import { renderReact, stack } from '../../../.storybook/render-react';
import { Alert, LoadingState } from './index.js';

// React versions, shown next to the vanilla stories of the same component.
export default {
  title: 'Components/Feedback'
};

export const ReactAlertVariants = () =>
  renderReact(() => (
    <div style={stack('1rem')}>
      <Alert variant="success" title="Success" description="Operation completed." />
      <Alert variant="error" title="Error" description="Something went wrong." />
      <Alert variant="warning" title="Warning" description="Check the highlighted fields." />
      <Alert variant="info" title="Info" description="Changes are saved automatically." dismissible />
    </div>
  ));
ReactAlertVariants.storyName = 'React: Alert Variants';

export const ReactLoadingState = () => renderReact(() => <LoadingState text="Loading data..." />);
ReactLoadingState.storyName = 'React: Loading State';
