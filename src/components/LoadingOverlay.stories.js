import { createLoadingOverlay } from './Feedback.js';

export default {
  title: 'Feedback/Loading/Loading Overlay',
  id: 'components-feedback',
};

export const LoadingOverlay = () => {
  return createLoadingOverlay({ text: 'Loading data...' });
};

export const SimpleLoadingOverlay = () => {
  return createLoadingOverlay({ text: 'Please wait...' });
};
LoadingOverlay.storyName = 'Default';
SimpleLoadingOverlay.storyName = 'Simple';
