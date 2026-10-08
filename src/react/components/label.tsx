import React, { forwardRef } from 'react';

export interface LabelProps
  extends Omit<React.LabelHTMLAttributes<HTMLLabelElement>, 'className'> {
  readonly required?: boolean;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ children, required, ...rest }, ref) => {
    return (
      <label ref={ref} className="isu-form-label" {...rest}>
        {children}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
    );
  }
);

Label.displayName = 'Label';

