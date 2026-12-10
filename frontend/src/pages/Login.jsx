
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      const response = await api.post('/auth/login', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      localStorage.setItem('token', response.data.access_token);
      await navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Une erreur est survenue.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[650px] flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden">

        {/* Partie gauche */}
        <div className="hidden md:flex flex-col justify-between p-10 text-white bg-gradient-to-br from-blue-900 via-blue-700 to-indigo-600">
          <div>
            <div className="flex items-center gap-3 mb-16">
              <div className="bg-white/20 p-3 rounded-xl text-2xl">✓</div>
              <span className="text-xl font-bold tracking-wide">
                TaskManager
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-tight mb-6">
              Organisez vos tâches.
              <br />
              Atteignez vos objectifs.
            </h1>

            <p className="text-blue-100 text-lg leading-relaxed">
              Gérez vos activités, suivez votre progression et
              gardez le contrôle de vos projets dans un seul espace.
            </p>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-2xl p-5 backdrop-blur-sm">
            <p className="text-lg font-semibold mb-2">
              Votre productivité commence ici !
            </p>
            <p className="text-blue-100 text-sm">
              Un espace personnel pour mieux organiser votre travail.
            </p>
          </div>
        </div>

        {/* Partie droite : formulaire */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <div className="md:hidden text-blue-700 font-bold text-xl mb-8">
              ✓ TaskManager
            </div>

            <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-3">
              Bienvenue
            </p>

            <h2 className="text-3xl font-extrabold text-gray-800 mb-3">
              Bon retour !
            </h2>

            <p className="text-gray-500">
              Connectez-vous à votre espace personnel.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label htmlFor="email" className="block text-gray-700 font-semibold mb-2">
                  Adresse e-mail
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  ✉
                </span>

                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemple@email.com"
                  className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-gray-700 font-semibold mb-2">
                Mot de passe
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  🔒
                </span>

                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Votre mot de passe"
                  className="w-full pl-12 pr-16 py-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-600"
                >
                  {showPassword ? 'Masquer' : 'Afficher'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-200 transition duration-300 disabled:opacity-60"
            >
              {loading ? 'Connexion en cours...' : 'Se connecter →'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-500">
              Vous n'avez pas encore de compte ?
            </p>

            <Link
              to="/inscription"
              className="inline-block mt-2 text-blue-600 font-bold hover:text-indigo-700 transition"
            >
              Créer un compte gratuitement
            </Link>
          </div>

          <p className="text-center text-xs text-gray-400 mt-10">
            © 2026 TaskManager — Tous droits réservés
          </p>
        </div>
      </div>
    </div>
  );
}
