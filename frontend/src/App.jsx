
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import AddTask from './pages/AddTask';
import Login from './pages/Login';
import Register from './pages/Register';

import deskBg from './assets/background-bureau.jpg';

// Protection des pages privées
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');

  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Router>
      <div
        className="min-h-screen bg-cover bg-center bg-no-repeat text-gray-800 pb-12"
        style={{ backgroundImage: `url(${deskBg})` }}
      >
        <Navbar />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <div className="bg-white/80 p-6 rounded-xl shadow-lg backdrop-blur-sm">

            <Routes>
              {/* Pages publiques */}
              <Route path="/login" element={<Login />} />
              <Route path="/inscription" element={<Register />} />

              {/* Pages privées */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/ajouter"
                element={
                  <ProtectedRoute>
                    <AddTask />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

          </div>
        </div>
      </div>
    </Router>
  );
}
