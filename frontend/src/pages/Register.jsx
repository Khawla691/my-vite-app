
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    setLoading(true);

    try {
      await api.post('/auth/register', {
        username,
        email,
        password,
      });

      alert('Votre compte a été créé avec succès !');
      await navigate('/login');
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Une erreur est survenue lors de l'inscription."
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
              Commencez à organiser
              <br />
              votre réussite.
            </h1>

            <p className="text-blue-100 text-lg leading-relaxed">
              Créez votre espace personnel et gérez facilement
              vos tâches quotidiennes.
            </p>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-2xl p-5 backdrop-blur-sm">
            <p className="text-lg font-semibold mb-2">
              Un compte. Une meilleure organisation.
            </p>
            <p className="text-blue-100 text-sm">
              Retrouvez toutes vos tâches dans votre espace personnel.
            </p>
          </div>
        </div>

        {/* Formulaire */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">
          <div className="mb-7">
            <div className="md:hidden text-blue-700 font-bold text-xl mb-8">
              ✓ TaskManager
            </div>

            <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-3">
              Rejoignez-nous
            </p>

            <h2 className="text-3xl font-extrabold text-gray-800 mb-3">
              Créer un compte
            </h2>

            <p className="text-gray-500">
              Remplissez les informations ci-dessous.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label htmlFor="username" className="block text-gray-700 font-semibold mb-2">
                Nom d'utilisateur
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Votre nom"
                className="w-full px-4 py-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-gray-700 font-semibold mb-2">
                Adresse e-mail
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemple@email.com"
                className="w-full px-4 py-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-gray-700 font-semibold mb-2">
                Mot de passe
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Au moins 8 caractères"
                className="w-full px-4 py-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition"
                required
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-gray-700 font-semibold mb-2">
                Confirmer le mot de passe
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Répétez votre mot de passe"
                className="w-full px-4 py-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition"
                required
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="accent-blue-600"
              />
              Afficher les mots de passe
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-200 transition duration-300 disabled:opacity-60"
            >
              {loading ? 'Création en cours...' : 'Créer mon compte →'}
            </button>
          </form>

          <div className="mt-7 text-center text-gray-500">
            Vous avez déjà un compte ?
            <Link
              to="/login"
              className="block mt-2 text-blue-600 font-bold hover:text-indigo-700"
            >
              Se connecter
            </Link>
          </div>

          <p className="text-center text-xs text-gray-400 mt-7">
            © 2026 TaskManager — Tous droits réservés
          </p>
        </div>
      </div>
    </div>
  );
}
