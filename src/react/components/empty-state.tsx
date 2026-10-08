import React from 'react';

export interface EmptyStateProps {
  readonly icon?: React.ReactNode | false;
  readonly title?: React.ReactNode;
  readonly description?: React.ReactNode;
  readonly actions?: React.ReactNode;
  readonly size?: 'sm' | 'md';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actions,
  size = 'md'
}) => {
  const classes = ['isu-empty-state'];
  if (size === 'sm') {
    classes.push('isu-empty-state-sm');
  }
  return (
    <div className={classes.join(' ')}>
      {icon !== false ? (
        <div className="isu-empty-state-icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      {title ? <h3 className="isu-empty-state-title">{title}</h3> : null}
      {description ? (
        <p className="isu-empty-state-description">{description}</p>
      ) : null}
      {actions ? <div className="isu-empty-state-actions">{actions}</div> : null}
    </div>
  );
};

