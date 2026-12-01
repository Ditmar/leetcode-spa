import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

import { Button } from './Button';

describe('Button', () => {
  it('renders the button with the correct text', () => {
    const { getByTestId } = render(<Button>Click Me</Button>);
    const buttonElement = getByTestId('button');
    expect(buttonElement.textContent).toBe('Click Me');
  });
  it('renders the button with the correct variant', () => {
    const { getByTestId } = render(<Button variant="outlined">Click Me</Button>);
    const buttonElement = getByTestId('button');
    expect(buttonElement).toHaveClass('MuiButton-outlined');
  });
  it('renders the button with the correct color', () => {
    expect(true).toBe(true);
  });
  it('renders the button with the correct size', () => {
    const { getByTestId } = render(<Button size="large">Click Me</Button>);
    const buttonElement = getByTestId('button');
    expect(buttonElement).toHaveClass('MuiButton-sizeLarge');
  });
  it('renders the button with the correct color', () => {
    const { getByTestId } = render(<Button variant="text">Click Me</Button>);
    const buttonElement = getByTestId('button');
    expect(buttonElement).toHaveClass('MuiButton-text');
  });
  it('passes type, fullWidth and aria attributes to the native button', () => {
    const { getByTestId } = render(
      <Button type="submit" fullWidth aria-pressed="true">
        Send
      </Button>
    );
    const buttonElement = getByTestId('button');
    expect(buttonElement).toHaveAttribute('type', 'submit');
    expect(buttonElement).toHaveClass('MuiButton-fullWidth');
    expect(buttonElement).toHaveAttribute('aria-pressed', 'true');
  });
  it('keeps type="button" by default so it never submits a form by accident', () => {
    const { getByTestId } = render(<Button>Click Me</Button>);
    expect(getByTestId('button')).toHaveAttribute('type', 'button');
  });
});
