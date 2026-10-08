import React from 'react';

export interface ValidationMessageProps {
  readonly id?: string;
  readonly message?: string;
}

export const ValidationMessage: React.FC<ValidationMessageProps> = ({ id, message }) => {
  if (!message) {
    return null;
  }
  return (
    <p id={id} className="isu-form-error">
      {message}
    </p>
  );
};

