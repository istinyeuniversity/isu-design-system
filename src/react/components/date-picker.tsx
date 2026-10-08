import React, { forwardRef } from 'react';

export interface DatePickerProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'className' | 'onChange' | 'value' | 'defaultValue' | 'type'
  > {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly error?: boolean;
  readonly onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  ({ value, defaultValue, error, onChange, disabled, readOnly, required, ...rest }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
      if (onChange) {
        onChange(event.target.value, event);
      }
    };
    const resolvedDefaultValue = value === undefined ? defaultValue : undefined;
    const wrapperClasses = ['isu-date-picker'];
    const inputClasses = ['isu-date-picker-input'];
    if (error) {
      inputClasses.push('error');
    }
    return (
      <div className={wrapperClasses.join(' ')}>
        <input
          ref={ref}
          type="date"
          value={value}
          defaultValue={resolvedDefaultValue}
          onChange={handleChange}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          className={inputClasses.join(' ')}
          {...rest}
        />
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';

