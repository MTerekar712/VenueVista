import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { FavoritesProvider } from './context/FavoritesContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Explore from './pages/Explore';
import VenueDetails from './pages/VenueDetails';
import About from './pages/About';
import Contact from './pages/Contact';
import AiPlanner from './pages/AiPlanner';
import NotFound from './pages/NotFound';

function App() {
  return (
    <FavoritesProvider>
      <ScrollToTop />
      <Navbar />
      <main className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/venues/:id" element={<VenueDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/ai-planner" element={<AiPlanner />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: 'Inter, sans-serif',
          },
        }}
        richColors
        closeButton
      />
    </FavoritesProvider>
  );
}

export default App;
