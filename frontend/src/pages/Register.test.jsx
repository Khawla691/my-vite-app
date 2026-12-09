
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import Register from './Register';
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

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/inscription']}>
      <Register />
      <CurrentPath />
    </MemoryRouter>
  );
}

function fillForm(password, confirmPassword) {
  fireEvent.change(screen.getByPlaceholderText('Votre nom'), {
    target: { value: 'Utilisateur Test' },
  });

  fireEvent.change(screen.getByPlaceholderText('exemple@email.com'), {
    target: { value: 'test@email.com' },
  });

  fireEvent.change(screen.getByPlaceholderText('Au moins 8 caractères'), {
    target: { value: password },
  });

  fireEvent.change(screen.getByPlaceholderText('Répétez votre mot de passe'), {
    target: { value: confirmPassword },
  });
}

describe('Register', () => {
  beforeEach(() => {
    api.post.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('affiche le formulaire d inscription', () => {
    renderRegister();

    expect(screen.getByPlaceholderText('Votre nom')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('exemple@email.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Au moins 8 caractères')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Répétez votre mot de passe')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Créer mon compte/i })).toBeInTheDocument();
  });

  it('affiche une erreur si les mots de passe sont différents', () => {
    renderRegister();

    fillForm('password123', 'password456');

    fireEvent.click(screen.getByRole('button', { name: /Créer mon compte/i }));

    expect(screen.getByText('Les deux mots de passe ne correspondent pas.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('refuse un mot de passe de moins de 8 caractères', () => {
    renderRegister();

    fillForm('abc123', 'abc123');

    fireEvent.click(screen.getByRole('button', { name: /Créer mon compte/i }));

    expect(screen.getByText('Le mot de passe doit contenir au moins 8 caractères.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('affiche et masque les mots de passe', () => {
    renderRegister();

    const password = screen.getByPlaceholderText('Au moins 8 caractères');
    const confirmation = screen.getByPlaceholderText('Répétez votre mot de passe');

    expect(password).toHaveAttribute('type', 'password');
    expect(confirmation).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('checkbox', { name: 'Afficher les mots de passe' }));

    expect(password).toHaveAttribute('type', 'text');
    expect(confirmation).toHaveAttribute('type', 'text');
  });

  it('crée le compte et redirige vers login', async () => {
    api.post.mockResolvedValue({ data: { message: 'Compte créé' } });
    vi.spyOn(window, 'alert').mockImplementation(() => {});

    renderRegister();

    fillForm('password123', 'password123');

    fireEvent.click(screen.getByRole('button', { name: /Créer mon compte/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/auth/register', {
        username: 'Utilisateur Test',
        email: 'test@email.com',
        password: 'password123',
      });

      expect(screen.getByTestId('current-path')).toHaveTextContent('/login');
    });

    expect(window.alert).toHaveBeenCalledWith('Votre compte a été créé avec succès !');
  });

  it('affiche une erreur si l inscription échoue', async () => {
    api.post.mockRejectedValue({
      response: {
        data: {
          detail: 'Cette adresse e-mail existe déjà.',
        },
      },
    });

    renderRegister();

    fillForm('password123', 'password123');

    fireEvent.click(screen.getByRole('button', { name: /Créer mon compte/i }));

    expect(
      await screen.findByText('Cette adresse e-mail existe déjà.')
    ).toBeInTheDocument();
  });
});
