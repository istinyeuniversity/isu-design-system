import React from 'react';

export interface LoadingStateProps {
  readonly text?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ text = 'Loading...' }) => {
  return (
    <div className="isu-loading-overlay" role="status" aria-live="polite">
      <div className="isu-flex isu-loading-overlay-content">
        <div className="isu-spinner isu-spinner-lg" aria-hidden="true" />
        <span className="isu-loading-text">{text}</span>
      </div>
    </div>
  );
};

