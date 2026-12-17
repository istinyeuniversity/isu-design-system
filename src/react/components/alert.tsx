import React from 'react';

export type AlertType = 'success' | 'error' | 'warning' | 'info';
export type AlertVariant = AlertType;

export interface AlertProps {
  readonly variant?: AlertVariant;
  /** @deprecated Use `variant`. */
  readonly type?: AlertType;
  readonly title?: React.ReactNode;
  readonly description?: React.ReactNode;
  readonly dismissible?: boolean;
  readonly onDismiss?: () => void;
  /** Accessible name of the dismiss button. Default `'Close'`. */
  readonly dismissLabel?: string;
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
  variant,
  type,
  title,
  description,
  dismissible,
  onDismiss,
  dismissLabel = 'Close'
}) => {
  const resolvedVariant: AlertVariant = variant ?? type ?? 'info';
  const rootClass = ['isu-alert', getAlertIconClassName(resolvedVariant)].join(' ');
  const handleDismiss = (): void => {
    if (onDismiss) {
      onDismiss();
    }
  };
  return (
    <div className={rootClass} role="status" aria-live="polite">
      <div className="isu-alert-body">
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
            className="isu-alert-dismiss"
            aria-label={dismissLabel}
            onClick={handleDismiss}
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
  );
};

