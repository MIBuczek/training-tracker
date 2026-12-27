import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from './app';

afterEach(cleanup);

describe('App', () => {
  it('renders the mockup sign-in screen', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Bardzo Ludzki Trener' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Zaloguj się' })).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Przełącznik widoków makiety' }),
    ).toBeInTheDocument();
  });

  it('switches between mock views and login methods', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Podopieczny' }));
    expect(screen.getByRole('heading', { name: 'Mój grafik' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Logowanie' }));
    fireEvent.click(screen.getByRole('button', { name: 'Telefon' }));
    expect(screen.getByLabelText('Numer telefonu')).toBeInTheDocument();
    expect(screen.getByText('Makieta demonstracyjna — nie wysyła kodów SMS.')).toBeInTheDocument();
  });

  it('switches the interface language between Polish and English', async () => {
    render(<App />);

    fireEvent.change(screen.getByRole('combobox', { name: 'Język' }), { target: { value: 'en' } });

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Demo view selector' })).toBeInTheDocument();

    fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), {
      target: { value: 'pl' },
    });
    expect(await screen.findByRole('heading', { name: 'Zaloguj się' })).toBeInTheDocument();
  });
});
