import React, { forwardRef } from 'react';
import type { SelectOption } from './select.js';

export interface MultiSelectProps
  extends Omit<
    React.SelectHTMLAttributes<HTMLSelectElement>,
    'className' | 'multiple' | 'onChange' | 'value' | 'defaultValue'
  > {
  readonly options: readonly SelectOption[];
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly error?: boolean;
  readonly onChange?: (value: string[], event: React.ChangeEvent<HTMLSelectElement>) => void;
}

export const MultiSelect = forwardRef<HTMLSelectElement, MultiSelectProps>(
  ({ options, value, defaultValue, error, onChange, disabled, required, ...rest }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
      const selectedValues: string[] = Array.from(event.target.selectedOptions).map(
        option => option.value
      );
      if (onChange) {
        onChange(selectedValues, event);
      }
    };
    const resolvedDefaultValue = value === undefined ? defaultValue : undefined;
    const classes = ['isu-select'];
    if (error) {
      classes.push('error');
    }
    return (
      <select
        ref={ref}
        multiple
        value={value as string[] | undefined}
        defaultValue={resolvedDefaultValue as string[] | undefined}
        onChange={handleChange}
        disabled={disabled}
        required={required}
        className={classes.join(' ')}
        {...rest}
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }
);

MultiSelect.displayName = 'MultiSelect';

