import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  PauseCircle,
  CalendarCheck,
  Clock,
  XCircle,
  Users,
  MessageSquare,
  Eye,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  PieChart,
  BarChart3,
} from 'lucide-react';
import { fetchDashboardStats, fetchDashboardCharts } from '../../services/adminService';

const STATUS_META = {
  pending: { label: 'Pending', color: 'bg-amber-500', pill: 'bg-amber-100 text-amber-800' },
  contacted: { label: 'Contacted', color: 'bg-blue-500', pill: 'bg-blue-100 text-blue-800' },
  confirmed: { label: 'Confirmed', color: 'bg-emerald-500', pill: 'bg-emerald-100 text-emerald-800' },
  rejected: { label: 'Rejected', color: 'bg-red-500', pill: 'bg-red-100 text-red-800' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-400', pill: 'bg-gray-100 text-gray-700' },
};

export default function AdminOverview({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, chartsRes] = await Promise.all([
        fetchDashboardStats(),
        fetchDashboardCharts(),
      ]);
      if (statsRes?.success) setStats(statsRes.data);
      if (chartsRes?.success) setCharts(chartsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
              <div className="w-9 h-9 bg-gray-200 rounded-xl mb-3" />
              <div className="h-7 w-16 bg-gray-200 rounded mb-1.5" />
              <div className="h-3.5 w-24 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-white rounded-2xl border border-gray-100 animate-pulse" />
          <div className="h-64 bg-white rounded-2xl border border-gray-100 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-800 text-sm">Could not load dashboard</p>
            <p className="text-red-700 text-sm mt-0.5">{error}</p>
          </div>
        </div>
        <button type="button" onClick={loadData} className="btn-outline text-sm py-2 px-4 shrink-0">
          Retry
        </button>
      </div>
    );
  }

  const s = stats || {};
  const kpiCards = [
    { label: 'Total Venues', value: s.totalVenues ?? 0, icon: Building2, tone: 'bg-sage text-primary', target: 'venues' },
    { label: 'Active Venues', value: s.activeVenues ?? 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700', target: 'venues' },
    { label: 'Inactive Venues', value: s.inactiveVenues ?? 0, icon: PauseCircle, tone: 'bg-gray-100 text-gray-700', target: 'venues' },
    { label: 'Total Enquiries', value: s.totalEnquiries ?? 0, icon: CalendarCheck, tone: 'bg-sage text-primary', target: 'enquiries' },
    { label: 'Pending Enquiries', value: s.pendingEnquiries ?? 0, icon: Clock, tone: 'bg-amber-50 text-amber-700', target: 'enquiries' },
    { label: 'Confirmed Enquiries', value: s.confirmedEnquiries ?? 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700', target: 'enquiries' },
    { label: 'Rejected / Cancelled', value: (s.rejectedEnquiries ?? 0) + (s.cancelledEnquiries ?? 0), icon: XCircle, tone: 'bg-red-50 text-red-600', target: 'enquiries' },
    { label: 'Registered Users', value: s.totalUsers ?? 0, icon: Users, tone: 'bg-blue-50 text-blue-700', target: 'users' },
    { label: 'Customer Queries', value: s.totalQueries ?? 0, icon: MessageSquare, tone: 'bg-purple-50 text-purple-700', target: 'queries' },
    { label: 'Website Visits', value: s.totalVisits ?? 0, icon: Eye, tone: 'bg-gold/15 text-primary', target: 'analytics' },
  ];

  const enquiriesOverTime = charts?.enquiriesOverTime || [];
  const maxEnqDay = Math.max(1, ...enquiriesOverTime.map((d) => d.count || 0));

  const venueCategories = charts?.venuesByEventCategory || [];
  const maxCat = Math.max(1, ...venueCategories.map((c) => c.count || 0));

  const statusDist = charts?.enquiryStatusDistribution || [];
  const totalDistCount = Math.max(1, statusDist.reduce((sum, item) => sum + (item.count || 0), 0));

  const trafficTrends = charts?.trafficTrends || [];
  const maxTraffic = Math.max(1, ...trafficTrends.map((t) => Math.max(t.visits || 0, t.pageviews || 0)));

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">
            Live database metrics across venues, enquiries, customer queries, users, and traffic.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="btn-outline min-h-[40px] py-2 px-4 text-sm inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Data
        </button>
      </div>

      {/* 10 Real KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate?.(kpi.target)}
              className="text-left bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-primary/20 transition-all group"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${kpi.tone}`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="font-display text-2xl font-bold text-dark tabular-nums group-hover:text-primary transition-colors">
                {Number(kpi.value).toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-muted mt-0.5">{kpi.label}</p>
            </button>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enquiries Over Time */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="font-display text-lg font-bold text-dark">Enquiries Over Time (Last 14 Days)</h2>
          </div>
          {enquiriesOverTime.length === 0 ? (
            <p className="text-sm text-muted py-10 text-center">No booking enquiries in the last 14 days.</p>
          ) : (
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[360px] flex items-end gap-2.5 h-44 pt-4">
                {enquiriesOverTime.map((item) => {
                  const pct = Math.round(((item.count || 0) / maxEnqDay) * 100);
                  return (
                    <div key={item.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[11px] font-semibold text-dark">{item.count}</span>
                      <div className="w-full flex items-end justify-center flex-1">
                        <div
                          className="w-5 sm:w-7 bg-primary rounded-t-md transition-all duration-500"
                          style={{ height: `${Math.max(8, pct)}%` }}
                          title={`${item.date}: ${item.count} enquiries`}
                        />
                      </div>
                      <span className="text-[10px] text-muted">{item.date.slice(5)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Enquiry Status Distribution */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <PieChart className="w-5 h-5 text-primary" />
            <h2 className="font-display text-lg font-bold text-dark">Enquiry Status Distribution</h2>
          </div>
          {statusDist.length === 0 ? (
            <p className="text-sm text-muted py-10 text-center">No enquiries recorded yet.</p>
          ) : (
            <div className="space-y-3.5">
              {statusDist.map((item) => {
                const meta = STATUS_META[item.status] || {
                  label: item.status || 'Unknown',
                  color: 'bg-gray-400',
                  pill: 'bg-gray-100 text-gray-700',
                };
                const pct = Math.round(((item.count || 0) / totalDistCount) * 100);
                return (
                  <div key={item.status}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className={`px-2 py-0.5 rounded-full font-semibold ${meta.pill}`}>
                        {meta.label}
                      </span>
                      <span className="text-dark font-semibold tabular-nums">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${meta.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Venue Distribution by Event Category */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <Building2 className="w-5 h-5 text-primary" />
            <h2 className="font-display text-lg font-bold text-dark">Venues by Event Category</h2>
          </div>
          {venueCategories.length === 0 ? (
            <p className="text-sm text-muted py-10 text-center">No venue categories found.</p>
          ) : (
            <div className="space-y-3">
              {venueCategories.map((cat) => {
                const pct = Math.round(((cat.count || 0) / maxCat) * 100);
                return (
                  <div key={cat.category}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-dark">{cat.category}</span>
                      <span className="text-muted font-semibold tabular-nums">{cat.count} venues</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gold rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Website Traffic Trends */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              <h2 className="font-display text-lg font-bold text-dark">Traffic Trends (Last 14 Days)</h2>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" /> Visits
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-gold inline-block" /> Views
              </span>
            </div>
          </div>
          {trafficTrends.length === 0 ? (
            <p className="text-sm text-muted py-10 text-center">No traffic data recorded yet.</p>
          ) : (
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[360px] flex items-end gap-2 h-44 pt-4">
                {trafficTrends.map((t) => {
                  const vPct = Math.round(((t.visits || 0) / maxTraffic) * 100);
                  const pPct = Math.round(((t.pageviews || 0) / maxTraffic) * 100);
                  return (
                    <div key={t.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-1 flex-1">
                        <div
                          className="w-2.5 sm:w-3.5 bg-primary rounded-t"
                          style={{ height: `${Math.max(t.visits ? 6 : 0, vPct)}%` }}
                          title={`Visits: ${t.visits}`}
                        />
                        <div
                          className="w-2.5 sm:w-3.5 bg-gold rounded-t"
                          style={{ height: `${Math.max(t.pageviews ? 6 : 0, pPct)}%` }}
                          title={`Pageviews: ${t.pageviews}`}
                        />
                      </div>
                      <span className="text-[10px] text-muted">{t.date.slice(5)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
