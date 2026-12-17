import { act, fireEvent } from '@testing-library/react';

// Storybook uses the HTML framework, so React stories mount themselves via
// .storybook/render-react. Every story must render without React errors
// (e.g. hooks called outside a component).
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const modules = import.meta.glob('./**/*.stories.tsx', { eager: true }) as Record<string, Record<string, unknown>>;

const stories = Object.entries(modules).flatMap(([file, mod]) =>
  Object.entries(mod)
    .filter(([name, value]) => name !== 'default' && typeof value === 'function')
    .map(([name, story]) => [`${file} › ${name}`, story as () => HTMLElement] as const),
);

describe('React stories', () => {
  it('finds the stories', () => {
    expect(stories.length).toBeGreaterThanOrEqual(8);
  });

  it.each(stories)('%s renders', async (_name, story) => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    let el!: HTMLElement;
    await act(async () => {
      el = story();
      document.body.appendChild(el);
    });
    expect(errors).not.toHaveBeenCalled();
    expect(el.childElementCount).toBeGreaterThan(0);
    errors.mockRestore();
    el.remove();
  });

  it('keeps state in controlled stories', async () => {
    const { ReactTextInputError: ErrorState } = modules['./components/text-input.stories.tsx'] as { ReactTextInputError: () => HTMLElement };
    let el!: HTMLElement;
    await act(async () => {
      el = ErrorState();
      document.body.appendChild(el);
    });
    const input = el.querySelector('input') as HTMLInputElement;
    expect(el.textContent).toContain('Value is required');
    await act(async () => {
      fireEvent.change(input, { target: { value: 'Ada' } });
    });
    expect(input.value).toBe('Ada');
    expect(el.textContent).not.toContain('Value is required');
    el.remove();
  });
});
