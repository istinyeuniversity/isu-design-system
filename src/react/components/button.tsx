import React, { forwardRef } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'success'
  | 'warning'
  | 'error';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'className' | 'type' | 'onClick'
  > {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly loading?: boolean;
  readonly iconLeft?: React.ReactNode;
  readonly iconRight?: React.ReactNode;
  readonly onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      disabled,
      loading,
      iconLeft,
      iconRight,
      onClick,
      ...rest
    },
    ref
  ) => {
    const variantClasses: Record<ButtonVariant, string> = {
      primary: 'isu-button-primary',
      secondary: 'isu-button-secondary',
      outline: 'isu-button-outline',
      ghost: 'isu-button-ghost',
      success: 'isu-button-success',
      warning: 'isu-button-warning',
      error: 'isu-button-error'
    };
    const sizeClasses: Record<ButtonSize, string> = {
      sm: 'isu-button-sm',
      md: 'isu-button-md',
      lg: 'isu-button-lg',
      xl: 'isu-button-xl'
    };
    const classes: string[] = [
      'isu-button',
      variantClasses[variant],
      sizeClasses[size]
    ];
    if (loading) {
      classes.push('isu-button-loading');
    }
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
      if (disabled || loading) {
        event.preventDefault();
        return;
      }
      if (onClick) {
        onClick(event);
      }
    };
    const renderIcon = (icon: React.ReactNode, side: 'left' | 'right'): React.ReactNode => {
      if (!icon) {
        return null;
      }
      const iconClass =
        side === 'left' ? 'isu-button-icon isu-button-icon-left' : 'isu-button-icon isu-button-icon-right';
      return (
        <span className={iconClass} aria-hidden="true">
          {icon}
        </span>
      );
    };
    const isDisabled = disabled || loading;
    const ariaBusy = loading ? 'true' : undefined;
    return (
      <button
        ref={ref}
        type="button"
        className={classes.join(' ')}
        disabled={isDisabled}
        aria-busy={ariaBusy}
        onClick={handleClick}
        {...rest}
      >
        {renderIcon(iconLeft, 'left')}
        {children ? <span className="isu-button-label">{children}</span> : null}
        {renderIcon(iconRight, 'right')}
      </button>
    );
  }
);

Button.displayName = 'Button';

