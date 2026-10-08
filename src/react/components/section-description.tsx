import React from 'react';

export interface SectionDescriptionProps {
  readonly id?: string;
  readonly children?: React.ReactNode;
}

export const SectionDescription: React.FC<SectionDescriptionProps> = ({ id, children }) => {
  if (!children) {
    return null;
  }
  return (
    <p id={id} className="isu-body-sm">
      {children}
    </p>
  );
};

