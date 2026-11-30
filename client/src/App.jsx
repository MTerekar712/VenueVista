import React, { useEffect, Suspense } from 'react';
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
import Login from './pages/Login';
import Signup from './pages/Signup';
import NotFound from './pages/NotFound';

// Lazy-loaded routes — keeps admin & heavy pages out of the main bundle
const AiPlanner = React.lazy(() => import('./pages/AiPlanner'));
const Profile = React.lazy(() => import('./pages/Profile'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const AdminAnalytics = React.lazy(() => import('./pages/AdminAnalytics'));

// Shared loading spinner for Suspense fallback
function LazyFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-muted font-body">Loading…</p>
      </div>
    </div>
  );
}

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
            <Suspense fallback={<LazyFallback />}>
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
            </Suspense>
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
