import React, { forwardRef } from 'react';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

export interface SelectProps
  extends Omit<
    React.SelectHTMLAttributes<HTMLSelectElement>,
    'className' | 'onChange' | 'value' | 'defaultValue'
  > {
  readonly options: readonly SelectOption[];
  readonly value?: string;
  readonly defaultValue?: string;
  readonly placeholderLabel?: string;
  readonly error?: boolean;
  readonly onChange?: (value: string, event: React.ChangeEvent<HTMLSelectElement>) => void;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      options,
      value,
      defaultValue,
      placeholderLabel,
      error,
      onChange,
      disabled,
      required,
      ...rest
    },
    ref
  ) => {
    const handleChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
      if (onChange) {
        onChange(event.target.value, event);
      }
    };
    const resolvedDefaultValue = value === undefined ? defaultValue : undefined;
    const classes = ['isu-select'];
    if (error) {
      classes.push('error');
    }
    const hasPlaceholder = placeholderLabel !== undefined;
    return (
      <select
        ref={ref}
        value={value}
        defaultValue={resolvedDefaultValue}
        onChange={handleChange}
        disabled={disabled}
        required={required}
        className={classes.join(' ')}
        {...rest}
      >
        {hasPlaceholder ? (
          <option value="">{placeholderLabel}</option>
        ) : null}
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }
);

Select.displayName = 'Select';

