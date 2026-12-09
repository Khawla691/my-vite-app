
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import Login from './Login';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

function CurrentPath() {
  const location = useLocation();
  return <p data-testid="current-path">{location.pathname}</p>;
}

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Login />
      <CurrentPath />
    </MemoryRouter>
  );
}

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear();
    api.post.mockReset();
  });

  it('affiche le formulaire de connexion', () => {
    renderLogin();

    expect(screen.getByPlaceholderText('exemple@email.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Votre mot de passe')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Se connecter/i })).toBeInTheDocument();
  });

  it('permet d afficher et de masquer le mot de passe', () => {
    renderLogin();

    const passwordInput = screen.getByPlaceholderText('Votre mot de passe');

    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'Afficher' }));

    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: 'Masquer' }));

    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('enregistre le token et redirige après une connexion réussie', async () => {
    api.post.mockResolvedValue({
      data: {
        access_token: 'fake-token',
      },
    });

    renderLogin();

    fireEvent.change(screen.getByPlaceholderText('exemple@email.com'), {
      target: { value: 'test@email.com' },
    });

    fireEvent.change(screen.getByPlaceholderText('Votre mot de passe'), {
      target: { value: 'password123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));

    await waitFor(() => {
      expect(localStorage.getItem('token')).toBe('fake-token');
      expect(screen.getByTestId('current-path')).toHaveTextContent('/');
    });

    expect(api.post).toHaveBeenCalledWith(
      '/auth/login',
      expect.any(URLSearchParams),
      expect.objectContaining({
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      })
    );
  });

  it('affiche un message si la connexion échoue', async () => {
    api.post.mockRejectedValue({
      response: {
        data: {
          detail: 'Identifiants incorrects',
        },
      },
    });

    renderLogin();

    fireEvent.change(screen.getByPlaceholderText('exemple@email.com'), {
      target: { value: 'test@email.com' },
    });

    fireEvent.change(screen.getByPlaceholderText('Votre mot de passe'), {
      target: { value: 'wrong-password' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));

    expect(await screen.findByText('Identifiants incorrects')).toBeInTheDocument();

    expect(localStorage.getItem('token')).toBeNull();
  });
});
