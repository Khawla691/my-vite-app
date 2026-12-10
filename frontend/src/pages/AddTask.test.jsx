
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import AddTask from './AddTask';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    post: vi.fn(),
    put: vi.fn(),
  },
}));

function CurrentPath() {
  const location = useLocation();
  return <p data-testid="current-path">{location.pathname}</p>;
}

function renderAddTask(props = {}) {
  return render(
    <MemoryRouter initialEntries={['/ajouter']}>
      <AddTask {...props} />
      <CurrentPath />
    </MemoryRouter>
  );
}

describe('AddTask', () => {
  beforeEach(() => {
    localStorage.clear();
    api.post.mockReset();
    api.put.mockReset();

    vi.spyOn(window, 'alert').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('affiche le formulaire de création de tâche', () => {
    renderAddTask();

    expect(
      screen.getByRole('heading', {
        name: 'Ajouter une nouvelle tâche',
      })
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Titre de la tâche *')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByLabelText('Statut')).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Ajouter la tâche' })
    ).toBeInTheDocument();
  });

  it('refuse un titre vide ou composé uniquement d espaces', () => {
    renderAddTask();

    fireEvent.change(screen.getByLabelText('Titre de la tâche *'), {
      target: { value: '   ' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Ajouter la tâche' })
    );

    expect(window.alert).toHaveBeenCalledWith(
      'Le titre est obligatoire !'
    );

    expect(api.post).not.toHaveBeenCalled();
  });

  it('ajoute une nouvelle tâche et redirige vers l accueil', async () => {
    api.post.mockResolvedValue({
      data: { id: 1 },
    });

    renderAddTask();

    fireEvent.change(screen.getByLabelText('Titre de la tâche *'), {
      target: { value: 'Préparer le rapport' },
    });

    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Terminer le rapport DevOps' },
    });

    fireEvent.change(screen.getByLabelText('Statut'), {
      target: { value: 'En cours' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Ajouter la tâche' })
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/tasks', {
        title: 'Préparer le rapport',
        description: 'Terminer le rapport DevOps',
        status: 'En cours',
      });

      expect(screen.getByTestId('current-path')).toHaveTextContent('/');
    });

    expect(window.alert).toHaveBeenCalledWith(
      'La tâche a été ajoutée avec succès ! '
    );
  });

  it('modifie une tâche existante', async () => {
    api.put.mockResolvedValue({
      data: { id: 7 },
    });

    const onUpdateSuccess = vi.fn();

    renderAddTask({
      taskToEdit: {
        id: 7,
        title: 'Ancien titre',
        description: 'Ancienne description',
        status: 'À faire',
      },
      onUpdateSuccess,
    });

    const titleInput = screen.getByLabelText('Titre de la tâche *');

    await waitFor(() => {
      expect(titleInput).toHaveValue('Ancien titre');
    });

    fireEvent.change(titleInput, {
      target: { value: 'Nouveau titre' },
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Enregistrer les modifications',
      })
    );

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/tasks/7', {
        title: 'Nouveau titre',
        description: 'Ancienne description',
        status: 'À faire',
      });

      expect(onUpdateSuccess).toHaveBeenCalledOnce();
    });

    expect(window.alert).toHaveBeenCalledWith(
      'La tâche a été modifiée avec succès ! '
    );
  });

  it('affiche un message si l enregistrement échoue', async () => {
    api.post.mockRejectedValue(new Error('Erreur serveur'));

    renderAddTask();

    fireEvent.change(screen.getByLabelText('Titre de la tâche *'), {
      target: { value: 'Nouvelle tâche' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Ajouter la tâche' })
    );

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        "Une erreur est survenue lors de l'enregistrement."
      );
    });

    expect(console.error).toHaveBeenCalled();
  });
});
