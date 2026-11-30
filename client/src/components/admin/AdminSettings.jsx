import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, Activity, Terminal, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { fetchActivityLogs } from '../../services/adminService';

export default function AdminSettings() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchActivityLogs({ page, limit: 12 });
      if (res?.success) {
        setLogs(res.data || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load activity logs.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      {/* Admin Account & Security Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sage text-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-dark">Admin Security & RBAC</h2>
              <p className="text-xs text-muted">Active administrator session</p>
            </div>
          </div>

          <div className="bg-ivory rounded-xl p-4 space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-muted">Signed-in Admin</span>
              <span className="font-semibold text-dark">{user?.name}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted">Email</span>
              <span className="font-medium text-dark">{user?.email}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted">Role</span>
              <span className="px-2 py-0.5 rounded-full bg-gold/20 text-dark text-xs font-bold uppercase">
                {user?.role}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted">API Enforcement</span>
              <span className="text-emerald-700 font-semibold text-xs">
                Server-side JWT + requireAdmin active
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gold/15 text-primary flex items-center justify-center">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-dark">Admin Provisioning</h2>
              <p className="text-xs text-muted">Controlled server-side administrator setup</p>
            </div>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            New admin accounts cannot be created through public signup or frontend requests.
            To promote or create an admin securely on the server, set{' '}
            <code className="px-1.5 py-0.5 rounded bg-gray-100 text-dark">ADMIN_EMAIL</code> and{' '}
            <code className="px-1.5 py-0.5 rounded bg-gray-100 text-dark">ADMIN_PASSWORD</code> in{' '}
            <code className="px-1.5 py-0.5 rounded bg-gray-100 text-dark">backend/.env</code> and run:
          </p>
          <pre className="p-3 rounded-xl bg-[#142B24] text-[#F7F5F0] text-xs overflow-x-auto">
            npm run create-admin
          </pre>
        </div>
      </div>

      {/* Admin Activity Log */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            <div>
              <h2 className="font-display text-lg font-bold text-dark">
                Admin Activity Log ({pagination.total})
              </h2>
              <p className="text-xs text-muted">Audit trail of venue, enquiry, query, and user changes</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadLogs}
            className="btn-outline py-1.5 px-3 text-xs inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-6 space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted">
            No administrative actions recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {logs.map((log) => (
              <div key={log._id} className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-sage text-primary text-[11px] font-bold">
                      {log.actionType}
                    </span>
                    <span className="text-sm font-medium text-dark">{log.description}</span>
                  </div>
                  <p className="text-xs text-muted mt-1">
                    By {log.adminName} ({log.adminEmail})
                  </p>
                </div>
                <span className="text-xs text-muted whitespace-nowrap shrink-0">
                  {log.createdAt ? new Date(log.createdAt).toLocaleString('en-IN') : ''}
                </span>
              </div>
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-muted">
            <span>Page {pagination.page} of {pagination.pages}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-lg border border-gray-200 bg-white disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
                className="p-2 rounded-lg border border-gray-200 bg-white disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
