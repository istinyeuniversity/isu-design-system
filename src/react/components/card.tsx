import React from 'react';

export type CardVariant = 'default' | 'hover-lift' | 'stat-card';

export interface CardProps {
  readonly title?: React.ReactNode;
  readonly footer?: React.ReactNode;
  readonly variant?: CardVariant;
  readonly hover?: boolean;
  readonly children?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  title,
  footer,
  variant = 'default',
  hover,
  children
}) => {
  let className = hover ? 'isu-card-hover' : 'isu-card';
  if (variant === 'hover-lift') {
    className = 'isu-card hover-lift';
  } else if (variant === 'stat-card') {
    className = 'isu-card stat-card';
  }
  return (
    <div className={className}>
      {title ? <h3 className="isu-heading-4 mb-3">{title}</h3> : null}
      {children ? <div className="isu-body">{children}</div> : null}
      {footer ? (
        <div className="mt-4 pt-4 border-t border-neutral/20">{footer}</div>
      ) : null}
    </div>
  );
};

