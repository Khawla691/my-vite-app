import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="bg-blue-600 p-4 text-white shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold">Gestionnaire de Tâches</h1>
        <div className="space-x-4">
          <Link to="/" className="hover:underline">Accueil</Link>
          <Link to="/ajouter" className="bg-white text-blue-600 px-4 py-2 rounded font-medium hover:bg-gray-100 transition">
            + Ajouter une tâche
          </Link>
        </div>
      </div>
    </nav>
  );
}