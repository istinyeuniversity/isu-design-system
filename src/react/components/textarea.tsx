import React, { forwardRef } from 'react';

export interface TextAreaProps
  extends Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    'className' | 'onChange' | 'value' | 'defaultValue'
  > {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly error?: boolean;
  readonly onChange?: (
    value: string,
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => void;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ value, defaultValue, error, onChange, disabled, readOnly, required, rows = 3, ...rest }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>): void => {
      if (onChange) {
        onChange(event.target.value, event);
      }
    };
    const resolvedDefaultValue = value === undefined ? defaultValue : undefined;
    const classes = ['isu-textarea'];
    if (error) {
      classes.push('error');
    }
    return (
      <textarea
        ref={ref}
        value={value}
        defaultValue={resolvedDefaultValue}
        rows={rows}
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

TextArea.displayName = 'TextArea';

