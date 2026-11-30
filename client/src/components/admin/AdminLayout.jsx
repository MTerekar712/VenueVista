import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  MessageSquare,
  Users,
  BarChart3,
  Settings,
  Landmark,
  Menu,
  X,
  ExternalLink,
  LogOut,
  Sun,
  Moon,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'venues', label: 'Venue Management', icon: Building2 },
  { id: 'enquiries', label: 'Booking Enquiries', icon: CalendarCheck, badgeKey: 'pendingEnquiries' },
  { id: 'queries', label: 'Customer Queries', icon: MessageSquare, badgeKey: 'unreadQueries' },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Admin Settings', icon: Settings },
];

export default function AdminLayout({ activeSection, onSelectSection, badges = {}, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelect = (id) => {
    onSelectSection(id);
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const currentMeta = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#142B24] text-[#F7F5F0]">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10 shrink-0">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-center">
            <Landmark className="w-5 h-5 text-gold" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight block leading-none">
              VenueVista
            </span>
            <span className="text-[10px] uppercase tracking-widest text-gold font-semibold">
              Admin Console
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const badgeCount = item.badgeKey ? Number(badges[item.badgeKey] || 0) : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all min-h-[44px] ${
                isActive
                  ? 'bg-[#2A5243] text-gold border-l-2 border-gold shadow-sm'
                  : 'text-[#F7F5F0]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-gold' : 'text-[#F7F5F0]/70'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {badgeCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gold text-[#142B24] shrink-0">
                  {badgeCount > 99 ? '99+' : badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Links */}
      <div className="p-3 border-t border-white/10 space-y-1.5 shrink-0">
        <Link
          to="/"
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#F7F5F0]/80 hover:bg-white/10 hover:text-white transition-colors min-h-[42px]"
        >
          <ExternalLink className="w-4 h-4 text-gold shrink-0" />
          <span>View Live Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/20 transition-colors min-h-[42px]"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-white/10 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] z-[110] shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-dark hover:bg-gray-100 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-dark truncate">
                {currentMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-gray-200 text-dark hover:bg-gray-100 transition-colors"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4 text-gold" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-gray-200">
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div className="text-left leading-tight">
                <p className="text-xs font-semibold text-dark flex items-center gap-1">
                  {user?.name}
                  <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                </p>
                <p className="text-[11px] text-muted">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
