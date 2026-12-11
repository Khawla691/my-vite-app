
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Home from './Home';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('./AddTask', () => ({
  default: ({ taskToEdit, onUpdateSuccess }) => (
    <div data-testid="mock-add-task">
      <p>{taskToEdit?.title}</p>
      <button type="button" onClick={onUpdateSuccess}>
        Simuler succès modification
      </button>
    </div>
  ),
}));

const sampleTasks = [
  {
    id: 1,
    title: 'Préparer le rapport',
    description: 'Terminer le rapport DevOps',
    status: 'À faire',
  },
  {
    id: 2,
    title: 'Réviser le cours',
    description: 'Réviser SonarQube',
    status: 'En cours',
  },
  {
    id: 3,
    title: 'Déployer application',
    description: 'Déployer sur GitLab',
    status: 'Terminé',
  },
  {
    id: 4,
    title: 'Tâche sans description',
    description: '',
    status: 'À faire',
  },
];

function renderHome() {
  return render(<Home />);
}

describe('Home', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    api.get.mockResolvedValue({ data: [...sampleTasks] });
    api.delete.mockResolvedValue({});

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('affiche les tâches et les statistiques', async () => {
    renderHome();

    expect(await screen.findByText('Préparer le rapport')).toBeInTheDocument();
    expect(screen.getByText('Réviser le cours')).toBeInTheDocument();
    expect(screen.getByText('Déployer application')).toBeInTheDocument();
    expect(screen.getByText('Aucune description')).toBeInTheDocument();
    expect(screen.getByText('Mes Tâches de Formation')).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/tasks/');
  });

  it('affiche un message si aucune tâche n existe', async () => {
    api.get.mockResolvedValueOnce({ data: [] });

    renderHome();

    expect(
      await screen.findByText(
        'Aucune tâche enregistrée pour le moment.'
      )
    ).toBeInTheDocument();
  });

  it('gère une erreur lors du chargement des tâches', async () => {
    api.get.mockRejectedValueOnce(new Error('Erreur serveur'));

    renderHome();

    expect(
      await screen.findByText(
        'Aucune tâche enregistrée pour le moment.'
      )
    ).toBeInTheDocument();

    expect(console.error).toHaveBeenCalled();
  });

  it('recherche une tâche par son titre', async () => {
    renderHome();

    expect(await screen.findByText('Préparer le rapport')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(
      '🔍 Rechercher une tâche par titre...'
    );

    fireEvent.change(searchInput, {
      target: { value: 'rapport' },
    });

    expect(screen.getByText('Préparer le rapport')).toBeInTheDocument();
    expect(screen.queryByText('Réviser le cours')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Effacer' }));

    expect(screen.getByText('Réviser le cours')).toBeInTheDocument();
  });

  it('filtre les tâches par statut', async () => {
    renderHome();

    expect(await screen.findByText('Préparer le rapport')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Terminé' }));

    expect(screen.getByText('Déployer application')).toBeInTheDocument();
    expect(screen.queryByText('Préparer le rapport')).not.toBeInTheDocument();
  });

  it('affiche un message si aucune tâche ne correspond aux critères', async () => {
    renderHome();

    await screen.findByText('Préparer le rapport');

    fireEvent.change(
      screen.getByPlaceholderText('🔍 Rechercher une tâche par titre...'),
      { target: { value: 'tâche inexistante' } }
    );

    expect(
      screen.getByText('Aucune tâche ne correspond à vos critères.')
    ).toBeInTheDocument();
  });

  it('supprime une tâche après confirmation', async () => {
    renderHome();

    expect(await screen.findByText('Préparer le rapport')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Supprimer' })[0]);

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/tasks/1');
      expect(screen.queryByText('Préparer le rapport')).not.toBeInTheDocument();
    });
  });

  it('annule la suppression si l utilisateur refuse la confirmation', async () => {
    window.confirm.mockReturnValue(false);

    renderHome();

    expect(await screen.findByText('Préparer le rapport')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Supprimer' })[0]);

    expect(api.delete).not.toHaveBeenCalled();
    expect(screen.getByText('Préparer le rapport')).toBeInTheDocument();
  });

  it('gère une erreur lors de la suppression individuelle', async () => {
    api.delete.mockRejectedValueOnce(new Error('Erreur serveur'));

    renderHome();

    await screen.findByText('Préparer le rapport');

    fireEvent.click(screen.getAllByRole('button', { name: 'Supprimer' })[0]);

    await waitFor(() => {
      expect(console.error).toHaveBeenCalled();
    });

    expect(screen.getByText('Préparer le rapport')).toBeInTheDocument();
  });

  it('sélectionne et désélectionne une tâche', async () => {
    renderHome();

    await screen.findByText('Préparer le rapport');

    const checkbox = screen.getAllByRole('checkbox')[0];

    fireEvent.click(checkbox);

    expect(
      screen.getByRole('button', { name: /Supprimer la sélection \(1\)/ })
    ).toBeInTheDocument();

    fireEvent.click(checkbox);

    expect(
      screen.queryByRole('button', { name: /Supprimer la sélection/ })
    ).not.toBeInTheDocument();
  });

  it('sélectionne et désélectionne toutes les tâches', async () => {
    renderHome();

    await screen.findByText('Préparer le rapport');

    fireEvent.click(screen.getByRole('button', { name: /Tout sélectionner/ }));

    expect(
      screen.getByRole('button', { name: /Supprimer la sélection \(4\)/ })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Tout désélectionner/ })
    );

    expect(
      screen.queryByRole('button', { name: /Supprimer la sélection/ })
    ).not.toBeInTheDocument();
  });

  it('supprime plusieurs tâches après confirmation', async () => {
    renderHome();

    await screen.findByText('Préparer le rapport');

    const checkboxes = screen.getAllByRole('checkbox');

    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);

    fireEvent.click(
      screen.getByRole('button', { name: /Supprimer la sélection \(2\)/ })
    );

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledTimes(2);
      expect(api.delete).toHaveBeenCalledWith('/tasks/1');
      expect(api.delete).toHaveBeenCalledWith('/tasks/2');

      expect(screen.queryByText('Préparer le rapport')).not.toBeInTheDocument();
      expect(screen.queryByText('Réviser le cours')).not.toBeInTheDocument();
    });

    expect(window.alert).toHaveBeenCalledWith(
      '2 tâches ont été supprimées avec succès ! 🗑️'
    );
  });

  it('gère une erreur lors de la suppression groupée', async () => {
    api.delete.mockRejectedValue(new Error('Erreur serveur'));

    renderHome();

    await screen.findByText('Préparer le rapport');

    fireEvent.click(screen.getAllByRole('checkbox')[0]);

    fireEvent.click(
      screen.getByRole('button', { name: /Supprimer la sélection \(1\)/ })
    );

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        'Une erreur est survenue lors de la suppression.'
      );
    });

    expect(console.error).toHaveBeenCalled();
    expect(screen.getByText('Préparer le rapport')).toBeInTheDocument();
  });

  it('annule la suppression groupée si l utilisateur refuse', async () => {
    window.confirm.mockReturnValue(false);

    renderHome();

    await screen.findByText('Préparer le rapport');

    fireEvent.click(screen.getAllByRole('checkbox')[0]);

    fireEvent.click(
      screen.getByRole('button', { name: /Supprimer la sélection \(1\)/ })
    );

    expect(api.delete).not.toHaveBeenCalled();
    expect(screen.getByText('Préparer le rapport')).toBeInTheDocument();
  });

  it('ouvre le formulaire de modification et recharge les tâches après succès', async () => {
    renderHome();

    await screen.findByText('Préparer le rapport');

    fireEvent.click(screen.getAllByRole('button', { name: 'Modifier' })[0]);

    expect(screen.getByText('Mode Modification')).toBeInTheDocument();
    expect(screen.getByTestId('mock-add-task')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Simuler succès modification' })
    );

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledTimes(2);
      expect(screen.queryByTestId('mock-add-task')).not.toBeInTheDocument();
    });
  });
});
