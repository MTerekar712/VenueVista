import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminLayout from '../components/admin/AdminLayout';
import AdminOverview from '../components/admin/AdminOverview';
import AdminVenues from '../components/admin/AdminVenues';
import AdminEnquiries from '../components/admin/AdminEnquiries';
import AdminQueries from '../components/admin/AdminQueries';
import AdminUsers from '../components/admin/AdminUsers';
import AdminAnalyticsPanel from '../components/admin/AdminAnalyticsPanel';
import AdminSettings from '../components/admin/AdminSettings';
import { fetchDashboardStats } from '../services/adminService';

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
    </AdminLayout>
  );
}
