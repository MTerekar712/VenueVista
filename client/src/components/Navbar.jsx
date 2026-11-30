import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Landmark, Menu, X, Heart, Sparkles, User, LogOut, ChevronDown, Sun, Moon, BarChart3 } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { animateMobileNavItems } from '../utils/gsapAnimations';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore Venues' },
  { to: '/#categories', label: 'Categories', isAnchor: true },
  { to: '/ai-planner', label: 'AI Planner', isAi: true },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const mobileDrawerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { favoritesCount } = useFavorites();
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen || !mobileDrawerRef.current) return undefined;
    const ctx = animateMobileNavItems(mobileDrawerRef.current);
    return () => {
      if (ctx) ctx.revert();
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleCategoryClick = (e) => {
    setMobileOpen(false);
    if (isHome) {
      e.preventDefault();
      const el = document.getElementById('categories');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navBg = scrolled || !isHome
    ? 'bg-white/95 backdrop-blur-md shadow-md'
    : 'bg-transparent';
  const textColor = scrolled || !isHome ? 'text-dark' : 'text-white';
  const logoColor = scrolled || !isHome ? 'text-primary' : 'text-white';

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${navBg}`}>
      <div className="container-custom section-padding">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className={`flex items-center gap-2 ${logoColor} transition-colors duration-300`}>
            <Landmark className="w-7 h-7 md:w-8 md:h-8" />
            <span className="font-display text-xl md:text-2xl font-bold tracking-tight">VenueVista</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) =>
              link.isAnchor ? (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={handleCategoryClick}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${textColor} hover:bg-black/10`}
                >
                  {link.label}
                </Link>
              ) : link.isAi ? (
                <NavLink
                  key={link.label}
                  to={link.to}
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                      isActive
                        ? scrolled || !isHome
                          ? 'text-primary bg-sage'
                          : 'text-white bg-white/20'
                        : `${textColor} hover:bg-black/10`
                    }`
                  }
                >
                  <Sparkles className="w-3.5 h-3.5 text-gold" />
                  {link.label}
                </NavLink>
              ) : (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? scrolled || !isHome
                          ? 'text-primary bg-sage'
                          : 'text-white bg-white/20'
                        : `${textColor} hover:bg-black/10`
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggleTheme}
              className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gold/60 ${
                scrolled || !isHome
                  ? isDark
                    ? 'bg-primary border-white/20'
                    : 'bg-sage border-gray-200'
                  : isDark
                    ? 'bg-primary/90 border-white/30'
                    : 'bg-white/20 border-white/30'
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 transform items-center justify-center rounded-full bg-white text-primary shadow-sm transition-transform duration-300 ${
                  isDark ? 'translate-x-7' : 'translate-x-1'
                }`}
              >
                {isDark ? (
                  <Moon className="w-3.5 h-3.5 text-primary" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-gold" />
                )}
              </span>
            </button>

            <Link
              to="/explore?favoritesOnly=true"
              className={`relative p-2 rounded-lg transition-all duration-200 ${textColor} hover:bg-black/10`}
              title="Favorites"
            >
              <Heart className="w-5 h-5" />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className={`flex items-center gap-2 py-1.5 pl-1.5 pr-3 rounded-full border transition-all ${
                    scrolled || !isHome
                      ? 'border-gray-200 bg-white text-dark hover:border-primary'
                      : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {user?.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-gold text-white text-xs font-bold flex items-center justify-center">
                      {(user?.name || 'U').charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="text-sm font-medium max-w-[110px] truncate">{user?.name?.split(' ')[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-semibold text-dark truncate">{user?.name}</p>
                      <p className="text-xs text-muted truncate">{user?.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-dark hover:bg-sage transition-colors"
                    >
                      <User className="w-4 h-4 text-primary" />
                      My Profile
                    </Link>
                    {user?.role === 'admin' && (
                      <Link
                        to="/admin/analytics"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-dark hover:bg-sage transition-colors"
                      >
                        <BarChart3 className="w-4 h-4 text-gold" />
                        Analytics Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${textColor} hover:bg-black/10`}
                >
                  Sign In
                </Link>
                <Link to="/signup" className="btn-primary text-sm py-2.5 px-5">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${textColor} hover:bg-black/10`}
            >
              {isDark ? <Sun className="w-5 h-5 text-gold" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`p-2 rounded-lg transition-colors ${textColor} hover:bg-black/10`}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>
      </header>

      {createPortal(
        <div
          className={`fixed inset-0 z-[90] lg:hidden ${
            mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
          aria-hidden={!mobileOpen}
        >
          {/* Opaque backdrop overlay */}
          <div
            className={`fixed inset-0 bg-black/65 transition-opacity duration-300 ${
              mobileOpen ? 'opacity-100' : 'opacity-0'
            }`}
            onClick={() => setMobileOpen(false)}
          />

          {/* Solid deep forest-green mobile drawer */}
          <aside
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className={`fixed top-0 right-0 h-[100dvh] w-80 max-w-[88vw] bg-[#142B24] text-[#F7F5F0] z-[100] shadow-2xl border-l border-white/10 flex flex-col overflow-y-auto transform transition-transform duration-300 ease-out ${
              mobileOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0 bg-[#142B24]">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 text-[#F7F5F0]"
              >
                <Landmark className="w-6 h-6 text-gold shrink-0" />
                <span className="font-display text-xl font-bold tracking-tight">VenueVista</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#F7F5F0] hover:bg-white/10 rounded-lg transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="p-4 flex flex-col gap-1.5 flex-1">
              {navLinks.map((link) =>
                link.isAnchor ? (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={handleCategoryClick}
                    className="mobile-nav-item min-h-[44px] px-4 py-3 rounded-xl text-[#F7F5F0] hover:bg-[#2A5243] hover:text-gold transition-colors font-medium flex items-center"
                  >
                    {link.label}
                  </Link>
                ) : link.isAi ? (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `mobile-nav-item min-h-[44px] px-4 py-3 rounded-xl font-medium transition-colors flex items-center gap-2.5 ${
                        isActive
                          ? 'bg-[#2A5243] text-gold border-l-2 border-gold'
                          : 'text-[#F7F5F0] hover:bg-[#2A5243] hover:text-gold'
                      }`
                    }
                  >
                    <Sparkles className="w-4 h-4 text-gold shrink-0" />
                    <span>{link.label}</span>
                  </NavLink>
                ) : (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `mobile-nav-item min-h-[44px] px-4 py-3 rounded-xl font-medium transition-colors flex items-center ${
                        isActive
                          ? 'bg-[#2A5243] text-gold border-l-2 border-gold'
                          : 'text-[#F7F5F0] hover:bg-[#2A5243] hover:text-gold'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                )
              )}

              <Link
                to="/explore?favoritesOnly=true"
                onClick={() => setMobileOpen(false)}
                className="mobile-nav-item min-h-[44px] px-4 py-3 rounded-xl text-[#F7F5F0] hover:bg-[#2A5243] hover:text-gold transition-colors font-medium flex items-center gap-2.5"
              >
                <Heart className="w-4 h-4 text-gold shrink-0" />
                <span>Favorites</span>
                {favoritesCount > 0 && (
                  <span className="ml-auto w-6 h-6 bg-gold text-[#142B24] text-xs font-bold rounded-full flex items-center justify-center">
                    {favoritesCount}
                  </span>
                )}
              </Link>

              <div className="mobile-nav-item min-h-[44px] px-4 py-3 rounded-xl flex items-center justify-between text-[#F7F5F0]">
                <span className="font-medium flex items-center gap-2.5">
                  {isDark ? <Moon className="w-4 h-4 text-gold shrink-0" /> : <Sun className="w-4 h-4 text-gold shrink-0" />}
                  <span>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isDark}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  onClick={toggleTheme}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-300 ${
                    isDark ? 'bg-[#2A5243] border-gold/50' : 'bg-white/15 border-white/30'
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-300 ${
                      isDark ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="pt-4 mt-2 border-t border-white/10 space-y-2.5">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="mobile-nav-item min-h-[44px] px-4 py-3 rounded-xl text-[#F7F5F0] hover:bg-[#2A5243] hover:text-gold transition-colors font-medium flex items-center gap-2.5"
                    >
                      <User className="w-4 h-4 text-gold shrink-0" />
                      <span className="truncate">My Profile ({user?.name?.split(' ')[0]})</span>
                    </Link>
                    {user?.role === 'admin' && (
                      <Link
                        to="/admin/analytics"
                        onClick={() => setMobileOpen(false)}
                        className="mobile-nav-item min-h-[44px] px-4 py-3 rounded-xl text-[#F7F5F0] hover:bg-[#2A5243] hover:text-gold transition-colors font-medium flex items-center gap-2.5"
                      >
                        <BarChart3 className="w-4 h-4 text-gold shrink-0" />
                        <span>Analytics Dashboard</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mobile-nav-item w-full min-h-[44px] px-4 py-3 rounded-xl text-red-300 hover:bg-red-500/20 transition-colors font-medium flex items-center gap-2.5"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="mobile-nav-item min-h-[44px] w-full flex items-center justify-center px-4 py-2.5 rounded-xl border border-white/30 text-[#F7F5F0] hover:bg-white/10 font-medium transition-colors"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="mobile-nav-item min-h-[44px] w-full flex items-center justify-center px-4 py-2.5 rounded-xl bg-gold text-[#142B24] hover:bg-gold/90 font-semibold transition-colors"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </aside>
        </div>,
        document.body
      )}
    </>
  );
}
