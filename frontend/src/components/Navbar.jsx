
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    void navigate('/login');
  };

  return (
    <nav className="bg-blue-600 p-4 text-white shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold">Gestionnaire de Tâches</h1>

        <div className="flex items-center gap-4">
          {token ? (
            <>
              <Link to="/" className="hover:underline">
                Accueil
              </Link>

              <Link
                to="/ajouter"
                className="bg-white text-blue-600 px-4 py-2 rounded font-medium hover:bg-gray-100 transition"
              >
                + Ajouter une tâche
              </Link>

              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded font-medium transition"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:underline">
                Connexion
              </Link>

              <Link
                to="/inscription"
                className="bg-white text-blue-600 px-4 py-2 rounded font-medium hover:bg-gray-100 transition"
              >
                Inscription
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
