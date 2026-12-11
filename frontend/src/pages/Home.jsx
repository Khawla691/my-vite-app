
import { useEffect, useState } from 'react';
import api from '../services/api';
import AddTask from './AddTask';

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);

  // 1. CHARGER LES TÂCHES
  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks/');
      setTasks(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des tâches :", error);
    }
  };

  useEffect(() => {
    void fetchTasks();
  }, []);

  // 2. SUPPRESSION UNIQUE
  const handleDelete = async (id) => {
    if (window.confirm("Voulez-vous vraiment supprimer cette tâche ?")) {
      try {
        await api.delete(`/tasks/${id}`);
        setTasks(tasks.filter(task => task.id !== id));
        setSelectedTaskIds(selectedTaskIds.filter(selectedId => selectedId !== id));
      } catch (error) {
        console.error("Erreur lors de la suppression :", error);
      }
    }
  };

  // 3. SUPPRESSION GROUPÉE
  const handleBulkDelete = async () => {
    const count = selectedTaskIds.length;

    if (window.confirm(`Voulez-vous vraiment supprimer les ${count} tâches sélectionnées ?`)) {
      try {
        const deletePromises = selectedTaskIds.map(id =>
          api.delete(`/tasks/${id}`)
        );

        await Promise.all(deletePromises);
        alert(`${count} tâches ont été supprimées avec succès ! 🗑️`);

        setTasks(tasks.filter(task => !selectedTaskIds.includes(task.id)));
        setSelectedTaskIds([]);
      } catch (error) {
        console.error("Erreur lors de la suppression groupée :", error);
        alert("Une erreur est survenue lors de la suppression.");
      }
    }
  };

  // 4. SÉLECTION D'UNE TÂCHE
  const handleSelectTask = (id) => {
    if (selectedTaskIds.includes(id)) {
      setSelectedTaskIds(selectedTaskIds.filter(selectedId => selectedId !== id));
    } else {
      setSelectedTaskIds([...selectedTaskIds, id]);
    }
  };

  // 5. TOUT SÉLECTIONNER / TOUT DÉSÉLECTIONNER
  const handleSelectAll = (filteredTasks) => {
    const filteredIds = filteredTasks.map(t => t.id);
    const allFilteredAreSelected = filteredIds.every(id => selectedTaskIds.includes(id));

    if (allFilteredAreSelected) {
      setSelectedTaskIds(selectedTaskIds.filter(id => !filteredIds.includes(id)));
    } else {
      const newSelection = Array.from(new Set([...selectedTaskIds, ...filteredIds]));
      setSelectedTaskIds(newSelection);
    }
  };

  // 6. STATISTIQUES DU TABLEAU DE BORD
  const totalTasks = tasks.length;
  const todoCount = tasks.filter(t => t.status === 'À faire').length;
  const pendingCount = tasks.filter(t => t.status === 'En cours').length;
  const completedCount = tasks.filter(t => t.status === 'Terminé').length;

  // 7. RECHERCHE ET FILTRAGE
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'Tous' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // 8. DATE DU JOUR AVEC ANNÉE
  const today = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className="mt-6">

      {/* EN-TÊTE ET DATE DU JOUR */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-2">
        <h2 className="text-2xl font-bold text-gray-800">
          Mes Tâches de Formation
        </h2>

        <p className="text-sm font-semibold text-gray-500 bg-white/80 px-3 py-1.5 rounded-lg shadow-sm backdrop-blur-sm inline-block self-start sm:self-auto">
          Aujourd'hui : {today}
        </p>
      </div>

      {/* TABLEAU DE BORD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">

        <div className="bg-white/90 p-4 rounded-xl shadow-sm border-b-4 border-blue-500 backdrop-blur-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Total Tâches
          </p>
          <p className="text-2xl font-black text-gray-800 mt-1">
            {totalTasks}
          </p>
        </div>

        <div className="bg-white/90 p-4 rounded-xl shadow-sm border-b-4 border-gray-400 backdrop-blur-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            À faire
          </p>
          <p className="text-2xl font-black text-gray-700 mt-1">
            {todoCount}
          </p>
        </div>

        <div className="bg-white/90 p-4 rounded-xl shadow-sm border-b-4 border-yellow-500 backdrop-blur-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            En cours
          </p>
          <p className="text-2xl font-black text-yellow-700 mt-1">
            {pendingCount}
          </p>
        </div>

        <div className="bg-white/90 p-4 rounded-xl shadow-sm border-b-4 border-green-500 backdrop-blur-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Terminées
          </p>
          <p className="text-2xl font-black text-green-700 mt-1">
            {completedCount}
          </p>
        </div>

      </div>

      {/* FORMULAIRE DE MODIFICATION */}
      {editingTask && (
        <div className="bg-yellow-50 p-6 rounded-lg shadow-md mb-8 border border-yellow-400">

          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-yellow-700">
              Mode Modification
            </h3>

            <button
              onClick={() => setEditingTask(null)}
              className="text-gray-500 hover:text-gray-700 font-bold"
            >
              Annuler
            </button>
          </div>

          <AddTask
            taskToEdit={editingTask}
            onUpdateSuccess={() => {
              setEditingTask(null);
              void fetchTasks();
            }}
          />

        </div>
      )}

      {/* RECHERCHE ET FILTRES */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

        <div className="relative rounded-md shadow-sm w-full md:max-w-md">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="🔍 Rechercher une tâche par titre..."
            className="w-full p-3 pl-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/90 backdrop-blur-sm"
          />

          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 font-bold text-sm"
            >
              Effacer
            </button>
          )}
        </div>

        <div className="flex bg-gray-200/80 p-1 rounded-lg backdrop-blur-sm self-start md:self-auto">
          {['Tous', 'À faire', 'En cours', 'Terminé'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition ${
                statusFilter === status
                  ? 'bg-white text-blue-600 shadow-sm font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

      </div>

      {/* ACTIONS GROUPÉES */}
      {filteredTasks.length > 0 && (
        <div className="flex justify-between items-center bg-white/80 p-3 rounded-lg mb-4 shadow-sm backdrop-blur-sm">

          <button
            onClick={() => handleSelectAll(filteredTasks)}
            className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition"
          >
            {filteredTasks.every(task => selectedTaskIds.includes(task.id))
              ? "Tout désélectionner"
              : "Tout sélectionner"}
          </button>

          {selectedTaskIds.length > 0 && (
            <button
              onClick={handleBulkDelete}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-md text-sm font-medium transition shadow-md"
            >
              Supprimer la sélection ({selectedTaskIds.length})
            </button>
          )}

        </div>
      )}

      {/* LISTE DES TÂCHES */}
      {filteredTasks.length === 0 ? (

        <p className="text-gray-500 italic bg-white/80 p-4 rounded-lg inline-block shadow-sm backdrop-blur-sm">
          {tasks.length === 0
            ? "Aucune tâche enregistrée pour le moment."
            : "Aucune tâche ne correspond à vos critères."}
        </p>

      ) : (

        <div className="grid gap-4">

          {filteredTasks.map(task => (
            <div
              key={task.id}
              className={`p-5 rounded-lg shadow border-l-4 border-blue-500 flex justify-between items-center backdrop-blur-sm transition hover:shadow-md ${
                selectedTaskIds.includes(task.id)
                  ? 'bg-blue-50/90 ring-1 ring-blue-300'
                  : 'bg-white/90'
              }`}
            >

              <div className="flex items-start space-x-4 flex-1">

                <input
                  type="checkbox"
                  checked={selectedTaskIds.includes(task.id)}
                  onChange={() => handleSelectTask(task.id)}
                  className="mt-1.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />

                <div>

                  <div className="flex items-center flex-wrap gap-2">

                    <h3 className="text-lg font-bold text-gray-900">
                      {task.title}
                    </h3>

                    <span className="text-xs text-gray-400 font-semibold bg-gray-100/80 px-2 py-0.5 rounded border border-gray-200">
                      {today}
                    </span>

                  </div>

                  <p className="text-gray-600 mt-2">
                    {task.description || (
                      <span className="italic text-gray-400">
                        Aucune description
                      </span>
                    )}
                  </p>

                  <span className={`inline-block mt-2 px-3 py-1 text-xs font-semibold rounded-full ${
                    task.status === 'Terminé'
                      ? 'bg-green-100 text-green-800'
                      : task.status === 'En cours'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                  }`}>
                    {task.status}
                  </span>

                </div>
              </div>

              <div className="flex space-x-2 ms-4">

                <button
                  onClick={() => setEditingTask(task)}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded text-sm font-medium transition shadow-sm"
                >
                  Modifier
                </button>

                <button
                  onClick={() => handleDelete(task.id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm font-medium transition shadow-sm"
                >
                  Supprimer
                </button>

              </div>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}
