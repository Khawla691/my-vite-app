import { useState, useEffect } from 'react';

import api from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function AddTask({ taskToEdit, onUpdateSuccess }) {
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('À faire');

  // Pré-remplissage automatique en mode modification
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title || '');
      setDescription(taskToEdit.description || '');
      setStatus(taskToEdit.status || 'À faire');
    } else {
      setTitle('');
      setDescription('');
      setStatus('À faire');
    }
  }, [taskToEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Le titre est obligatoire !");
      return;
    }

    const taskData = { title, description, status };

    try {
      if (taskToEdit && taskToEdit.id) {
        // 1. UPDATE (MÉTHODE PUT)
        await api.put(`/tasks/${taskToEdit.id}`, taskData);
        
        // Alerte Modification
        alert("La tâche a été modifiée avec succès ! ");
        
        if (onUpdateSuccess) {
          onUpdateSuccess(); 
        }
      } else {
        // 2. CREATE (MÉTHODE POST)
        await api.post('/tasks', taskData);
        
        // Alerte Ajout
        alert("La tâche a été ajoutée avec succès ! ");
        
        void navigate('/');
      }
    } catch (error) {
      console.error("Erreur lors de l'enregistrement de la tâche :", error);
      alert("Une erreur est survenue lors de l'enregistrement.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md max-w-lg mx-auto border border-gray-200">
      <h2 className="text-xl font-bold mb-4 text-gray-700">
        {taskToEdit ? "Modifier les informations" : "Ajouter une nouvelle tâche"}
      </h2>
      
      <div className="mb-4">
        <label htmlFor="taskTitle" className="block text-gray-700 font-medium mb-1">
            Titre de la tâche *
        </label>
        <input 
          type="text"
          id="taskTitle"
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          required 
        />
      </div>

      <div className="mb-4">
        <label htmlFor="taskDescription" className="block text-gray-700 font-medium mb-1">
            Description
        </label>
        <textarea 
          id="taskDescription"
          value={description} 
          onChange={(e) => setDescription(e.target.value)} 
          className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows="3"
        />
      </div>

      <div className="mb-6">
        <label htmlFor="taskStatus" className="block text-gray-700 font-medium mb-1">
          Statut
        </label>
        <select 
          id="taskStatus"
          value={status} 
          onChange={(e) => setStatus(e.target.value)} 
          className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="À faire">À faire</option>
          <option value="En cours">En cours</option>
          <option value="Terminé">Terminé</option>
        </select>
      </div>

      <button 
        type="submit" 
        className={`w-full text-white p-2 rounded font-semibold transition ${
          taskToEdit ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'
        }`}
      >
        {taskToEdit ? "Enregistrer les modifications" : "Ajouter la tâche"}
      </button>
    </form>
  );
}