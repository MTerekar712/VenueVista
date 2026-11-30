import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminLayout from '../components/admin/AdminLayout';
import { fetchDashboardStats } from '../services/adminService';

// Lazy-load heavy admin sections — each is 8–43 KB
const AdminOverview = React.lazy(() => import('../components/admin/AdminOverview'));
const AdminVenues = React.lazy(() => import('../components/admin/AdminVenues'));
const AdminEnquiries = React.lazy(() => import('../components/admin/AdminEnquiries'));
const AdminQueries = React.lazy(() => import('../components/admin/AdminQueries'));
const AdminUsers = React.lazy(() => import('../components/admin/AdminUsers'));
const AdminAnalyticsPanel = React.lazy(() => import('../components/admin/AdminAnalyticsPanel'));
const AdminSettings = React.lazy(() => import('../components/admin/AdminSettings'));

function SectionLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-gray-500">Loading section…</p>
      </div>
    </div>
  );
}

const VALID_SECTIONS = new Set([
  'overview',
  'venues',
  'enquiries',
  'queries',
  'users',
  'analytics',
  'settings',
]);

export default function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [activeSection, setActiveSection] = useState(
    VALID_SECTIONS.has(initialTab) ? initialTab : 'overview'
  );
  const [badges, setBadges] = useState({
    pendingEnquiries: 0,
    unreadQueries: 0,
  });

  const refreshBadges = useCallback(async () => {
    try {
      const res = await fetchDashboardStats();
      if (res?.success && res.data) {
        setBadges({
          pendingEnquiries: res.data.pendingEnquiries || 0,
          unreadQueries: res.data.unreadQueries || 0,
        });
      }
    } catch {
      // Non-blocking badge refresh
    }
  }, []);

  useEffect(() => {
    refreshBadges();
  }, [refreshBadges]);

  const handleSelectSection = (section) => {
    if (!VALID_SECTIONS.has(section)) return;
    setActiveSection(section);
    setSearchParams(section === 'overview' ? {} : { tab: section }, { replace: true });
  };

  return (
    <AdminLayout
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      badges={badges}
    >
      <Suspense fallback={<SectionLoader />}>
        {activeSection === 'overview' && (
          <AdminOverview onNavigate={handleSelectSection} />
        )}
        {activeSection === 'venues' && (
          <AdminVenues onStatsChanged={refreshBadges} />
        )}
        {activeSection === 'enquiries' && (
          <AdminEnquiries onStatsChanged={refreshBadges} />
        )}
        {activeSection === 'queries' && (
          <AdminQueries onStatsChanged={refreshBadges} />
        )}
        {activeSection === 'users' && <AdminUsers />}
        {activeSection === 'analytics' && <AdminAnalyticsPanel />}
        {activeSection === 'settings' && <AdminSettings />}
      </Suspense>
    </AdminLayout>
  );
}
