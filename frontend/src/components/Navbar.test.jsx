
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import Navbar from './Navbar';

function CurrentPath() {
  const location = useLocation();
  return <p data-testid="current-path">{location.pathname}</p>;
}

function renderNavbar() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Navbar />
      <CurrentPath />
    </MemoryRouter>
  );
}

describe('Navbar', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('affiche Connexion et Inscription si utilisateur non connecté', () => {
    renderNavbar();

    expect(screen.getByRole('link', { name: 'Connexion' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inscription' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Accueil' })).not.toBeInTheDocument();
  });

  it('affiche les liens de navigation si utilisateur connecté', () => {
    localStorage.setItem('token', 'fake-token');

    renderNavbar();

    expect(screen.getByRole('link', { name: 'Accueil' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ajouter une tâche/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Déconnexion/i })).toBeInTheDocument();
  });

  it('supprime le token et redirige vers login lors de la déconnexion', () => {
    localStorage.setItem('token', 'fake-token');

    renderNavbar();

    fireEvent.click(screen.getByRole('button', { name: /Déconnexion/i }));

    expect(localStorage.getItem('token')).toBeNull();
    expect(screen.getByTestId('current-path')).toHaveTextContent('/login');
  });
});
