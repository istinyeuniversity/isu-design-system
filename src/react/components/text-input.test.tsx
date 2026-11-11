import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TextInput } from './text-input.js';

describe('TextInput', () => {
  it('updates value and calls onChange', () => {
    const handleChange = vi.fn();
    render(<TextInput value="abc" onChange={handleChange} aria-label="Name" />);
    const input = screen.getByLabelText('Name') as HTMLInputElement;
    expect(input.value).toBe('abc');
    fireEvent.change(input, { target: { value: 'def' } });
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith('def', expect.any(Object));
  });
});

