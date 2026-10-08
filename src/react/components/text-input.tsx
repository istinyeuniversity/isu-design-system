import React, { forwardRef } from 'react';

export interface TextInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'className' | 'onChange' | 'value' | 'defaultValue'
  > {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly error?: boolean;
  readonly onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ value, defaultValue, error, onChange, disabled, readOnly, required, type = 'text', ...rest }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
      if (onChange) {
        onChange(event.target.value, event);
      }
    };
    const resolvedDefaultValue = value === undefined ? defaultValue : undefined;
    const classes = ['isu-input'];
    if (error) {
      classes.push('error');
    }
    return (
      <input
        ref={ref}
        type={type}
        value={value}
        defaultValue={resolvedDefaultValue}
        onChange={handleChange}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        className={classes.join(' ')}
        {...rest}
      />
    );
  }
);

TextInput.displayName = 'TextInput';

