import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './app';

describe('App', () => {
  it('renders the web app welcome heading and next steps', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hello there, Welcome web');
    expect(screen.getByRole('heading', { name: 'Next steps' })).toBeInTheDocument();
  });

  it('shows the web project command when project details are expanded', () => {
    render(<App />);

    const projectDetails = screen.getAllByText('View project details')[0].closest('details');
    projectDetails?.querySelector('summary')?.click();

    expect(projectDetails).toHaveAttribute('open');
    expect(within(projectDetails!).getByText('nx show project web')).toBeVisible();
  });
});
