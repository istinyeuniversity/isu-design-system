import React from 'react';

export interface FormFieldProps {
  readonly id?: string;
  readonly label?: React.ReactNode;
  readonly description?: React.ReactNode;
  readonly descriptionId?: string;
  readonly error?: React.ReactNode;
  readonly errorId?: string;
  readonly required?: boolean;
  readonly children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  description,
  descriptionId,
  error,
  errorId,
  required,
  children
}) => {
  return (
    <div className="isu-form-group">
      {label ? (
        <label className="isu-form-label" htmlFor={id}>
          {label}
          {required ? <span aria-hidden="true"> *</span> : null}
        </label>
      ) : null}
      {children}
      {description ? (
        <p id={descriptionId} className="isu-form-help">
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="isu-form-error">
          {error}
        </p>
      ) : null}
    </div>
  );
};

