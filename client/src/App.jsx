import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { PageTransition } from './components/MotionPrimitives';
import { trackPageView } from './services/analyticsService';
import { FavoritesProvider } from './context/FavoritesContext';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Explore from './pages/Explore';
import VenueDetails from './pages/VenueDetails';
import About from './pages/About';
import Contact from './pages/Contact';
import AiPlanner from './pages/AiPlanner';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import AdminAnalytics from './pages/AdminAnalytics';
import NotFound from './pages/NotFound';

function AppContent() {
  const { theme } = useTheme();
  const location = useLocation();
  const isAdminWorkspace = location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  useEffect(() => {
    // VenueDetails tracks its own venue_view with venueId & venueName
    if (!location.pathname.startsWith('/venues/')) {
      trackPageView({ path: location.pathname });
    }
  }, [location.pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <FavoritesProvider>
          <ScrollToTop />
          {!isAdminWorkspace && <Navbar />}
          <main className="min-h-screen overflow-x-hidden">
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<PageTransition><Home /></PageTransition>} />
                <Route path="/explore" element={<PageTransition><Explore /></PageTransition>} />
                <Route path="/venues/:id" element={<PageTransition><VenueDetails /></PageTransition>} />
                <Route path="/about" element={<PageTransition><About /></PageTransition>} />
                <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
                <Route path="/ai-planner" element={<PageTransition><AiPlanner /></PageTransition>} />
                <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
                <Route path="/signup" element={<PageTransition><Signup /></PageTransition>} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <PageTransition><Profile /></PageTransition>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/analytics"
                  element={
                    <ProtectedRoute requireAdmin>
                      <PageTransition><AdminAnalytics /></PageTransition>
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
              </Routes>
            </AnimatePresence>
          </main>
          {!isAdminWorkspace && <Footer />}
          <Toaster
            theme={theme}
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
      </AuthProvider>
    </MotionConfig>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
