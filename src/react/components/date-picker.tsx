import React, { forwardRef } from 'react';

/**
 * @deprecated Since 2.9.0, removed in 3.0. This is the browser's native date
 * input, not the ISU calendar. Use `<input data-isu-date-picker name="…" />`
 * and call `init(container)` from `isu-design-system` (see
 * docs/agents/classes.md); the form value stays `YYYY-MM-DD`.
 */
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

/**
 * @deprecated Since 2.9.0, removed in 3.0. This is the browser's native date
 * input, not the ISU calendar. Use `<input data-isu-date-picker name="…" />`
 * and call `init(container)` from `isu-design-system` (see
 * docs/agents/classes.md); the form value stays `YYYY-MM-DD`.
 */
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

