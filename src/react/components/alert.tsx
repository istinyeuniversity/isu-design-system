import React from 'react';

export type AlertType = 'success' | 'error' | 'warning' | 'info';

export interface AlertProps {
  readonly type?: AlertType;
  readonly title?: React.ReactNode;
  readonly description?: React.ReactNode;
  readonly dismissible?: boolean;
  readonly onDismiss?: () => void;
}

const getAlertIconClassName = (type: AlertType): string => {
  if (type === 'success') {
    return 'isu-alert-success';
  }
  if (type === 'error') {
    return 'isu-alert-error';
  }
  if (type === 'warning') {
    return 'isu-alert-warning';
  }
  return 'isu-alert-info';
};

export const Alert: React.FC<AlertProps> = ({
  type = 'info',
  title,
  description,
  dismissible,
  onDismiss
}) => {
  const rootClass = ['isu-alert', getAlertIconClassName(type)].join(' ');
  const handleDismiss = (): void => {
    if (onDismiss) {
      onDismiss();
    }
  };
  return (
    <div className={rootClass} role="status" aria-live="polite">
      <div className="isu-alert-icon">
        <div className="isu-alert-icon" aria-hidden="true" />
        <div className="isu-alert-content">
          {title ? <h4 className="isu-alert-title">{title}</h4> : null}
          {description ? (
            <p className="isu-alert-description">{description}</p>
          ) : null}
        </div>
        {dismissible ? (
          <button
            type="button"
            className="ml-4 text-current opacity-60 hover:opacity-100"
            aria-label="Close"
            onClick={handleDismiss}
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
  );
};

