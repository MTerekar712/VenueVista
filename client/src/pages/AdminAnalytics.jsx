import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Eye,
  Users,
  UserCheck,
  CalendarCheck,
  TrendingUp,
  MapPin,
  Globe,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { getAdminAnalytics } from '../services/analyticsService';

function TrafficBarChart({ title, data, labelKey }) {
  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.pageviews || 0, d.visits || 0))
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-5">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h2 className="font-display text-lg font-bold text-dark">{title}</h2>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" /> Visits
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-gold inline-block" /> Pageviews
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-muted py-10 text-center">No traffic data recorded yet.</p>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[420px] flex items-end gap-2 sm:gap-3 h-48 pt-4">
            {data.map((item) => {
              const visitPct = Math.round(((item.visits || 0) / maxVal) * 100);
              const pvPct = Math.round(((item.pageviews || 0) / maxVal) * 100);
              return (
                <div key={item[labelKey]} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1 flex-1">
                    <div
                      className="w-3 sm:w-4 bg-primary rounded-t transition-all duration-500"
                      style={{ height: `${Math.max(item.visits ? 6 : 0, visitPct)}%` }}
                      title={`Visits: ${item.visits}`}
                    />
                    <div
                      className="w-3 sm:w-4 bg-gold rounded-t transition-all duration-500"
                      style={{ height: `${Math.max(item.pageviews ? 6 : 0, pvPct)}%` }}
                      title={`Pageviews: ${item.pageviews}`}
                    />
                  </div>
                  <span className="text-[10px] text-muted truncate max-w-full">
                    {String(item[labelKey]).slice(-5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminAnalytics();
      if (res?.success) {
        setData(res.data);
      } else {
        setError(res?.message || 'Unable to load analytics.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const summary = data?.summary || {};
  const kpis = [
    { label: 'Total Visits', value: summary.totalVisits ?? 0, icon: Eye },
    { label: 'Unique Visitors', value: summary.uniqueVisitors ?? 0, icon: Users },
    { label: 'Today Visits', value: summary.todayVisits ?? 0, icon: TrendingUp },
    { label: 'Monthly Visits', value: summary.monthVisits ?? 0, icon: BarChart3 },
    { label: 'Registered Users', value: summary.registeredUsers ?? 0, icon: UserCheck },
    { label: 'Total Enquiries', value: summary.totalEnquiries ?? 0, icon: CalendarCheck },
  ];

  return (
    <div className="min-h-screen bg-ivory pt-24 pb-20 section-padding">
      <div className="container-custom space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-1">
              Admin Insights
            </span>
            <h1 className="heading-page font-bold text-dark">Website Analytics Dashboard</h1>
          </div>
          <button
            type="button"
            onClick={loadAnalytics}
            disabled={loading}
            className="btn-outline min-h-[44px] inline-flex items-center justify-center gap-2 text-sm py-2.5 px-5 self-start sm:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-sage text-primary flex items-center justify-center mb-3">
                  <Icon className="w-4 h-4" />
                </div>
                <p className="font-display text-2xl font-bold text-dark tabular-nums">
                  {Number(kpi.value).toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-muted mt-0.5">{kpi.label}</p>
              </div>
            );
          })}
        </div>

        {/* Traffic Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TrafficBarChart
            title="Daily Traffic (Last 14 Days)"
            data={data?.dailyTraffic || []}
            labelKey="date"
          />
          <TrafficBarChart
            title="Monthly Traffic (Last 6 Months)"
            data={data?.monthlyTraffic || []}
            labelKey="month"
          />
        </div>

        {/* Popular Venues & Popular Pages */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-primary" />
              <h2 className="font-display text-lg font-bold text-dark">Popular Venues</h2>
            </div>
            {!data?.popularVenues?.length ? (
              <p className="text-sm text-muted py-6 text-center">No venue views recorded yet.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {data.popularVenues.map((v) => (
                  <div key={v.venueId} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/venues/${v.venueId}`}
                        className="font-medium text-sm text-dark hover:text-primary truncate block"
                      >
                        {v.name || 'Venue'}
                      </Link>
                      {(v.location || v.city) && (
                        <p className="text-xs text-muted truncate">
                          {[v.location, v.city].filter(Boolean).join(', ')}
                        </p>
                      )}
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-sage text-primary text-xs font-semibold shrink-0">
                      {v.views} {v.views === 1 ? 'view' : 'views'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-5 h-5 text-primary" />
              <h2 className="font-display text-lg font-bold text-dark">Popular Pages</h2>
            </div>
            {!data?.popularPages?.length ? (
              <p className="text-sm text-muted py-6 text-center">No page views recorded yet.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {data.popularPages.map((p) => (
                  <div key={p.path} className="py-3 flex items-center justify-between gap-3">
                    <span className="text-sm font-mono text-dark truncate">{p.path}</span>
                    <span className="px-2.5 py-1 rounded-full bg-gold/15 text-dark text-xs font-semibold shrink-0">
                      {p.views} {p.views === 1 ? 'view' : 'views'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
