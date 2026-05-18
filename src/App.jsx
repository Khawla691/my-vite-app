import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AddTask from './pages/AddTask';

// NOUVEAU : On importe l'image d'arrière-plan depuis le dossier assets
import deskBg from './assets/background-bureau.jpg';

export default function App() {
  return (
    <Router>
      {/* NOUVEAU : On applique l'image en fond sur le conteneur principal avec Tailwind */}
      <div 
        className="min-h-screen bg-cover bg-center bg-no-repeat text-gray-800 pb-12" 
        style={{ backgroundImage: `url(${deskBg})` }}
      >
        
        {/* Votre barre de navigation (qui reste bleue en haut) */}
        <Navbar />

        {/* Le conteneur central de vos pages (on le rend un peu transparent pour mieux voir le fond) */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <div className="bg-white/80 p-6 rounded-xl shadow-lg backdrop-blur-sm">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/ajouter" element={<AddTask />} />
            </Routes>
          </div>
        </div>

      </div>
    </Router>
  );
}