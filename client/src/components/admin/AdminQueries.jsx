import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Eye,
  Trash2,
  Mail,
  Phone,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Save,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  fetchAdminQueries,
  updateAdminQueryStatus,
  updateAdminQueryNotes,
  deleteAdminQuery,
} from '../../services/adminService';
import ConfirmModal from './ConfirmModal';

const QUERY_STATUSES = [
  { value: 'new', label: 'New', badge: 'bg-gold/20 text-dark' },
  { value: 'read', label: 'Read', badge: 'bg-blue-100 text-blue-800' },
  { value: 'in_progress', label: 'In Progress', badge: 'bg-amber-100 text-amber-800' },
  { value: 'resolved', label: 'Resolved', badge: 'bg-emerald-100 text-emerald-800' },
];

function getStatusMeta(status) {
  return QUERY_STATUSES.find((s) => s.value === status) || QUERY_STATUSES[0];
}

export default function AdminQueries({ onStatsChanged }) {
  const [queries, setQueries] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadQueries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminQueries({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
      });
      if (res?.success) {
        setQueries(res.data || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load customer queries.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    loadQueries();
  }, [loadQueries]);

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await updateAdminQueryStatus(id, nextStatus);
      toast.success(res.message || 'Status updated.');
      setQueries((prev) => prev.map((q) => (q._id === id ? { ...q, status: nextStatus } : q)));
      if (selected?._id === id) {
        setSelected((prev) => ({ ...prev, status: nextStatus }));
      }
      onStatsChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const openQueryDetail = (q) => {
    setSelected(q);
    setNotesDraft(q.adminNotes || '');
    if (q.status === 'new') {
      handleStatusChange(q._id, 'read');
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSavingNotes(true);
    try {
      const res = await updateAdminQueryNotes(selected._id, notesDraft);
      toast.success(res.message || 'Notes saved.');
      setQueries((prev) => prev.map((q) => (q._id === selected._id ? { ...q, adminNotes: notesDraft } : q)));
      setSelected((prev) => ({ ...prev, adminNotes: notesDraft }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAdminQuery(deleteTarget._id);
      toast.success(res.message || 'Query deleted.');
      setDeleteTarget(null);
      if (selected?._id === deleteTarget._id) setSelected(null);
      await loadQueries();
      onStatsChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete query.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-dark">
            Customer Queries ({pagination.total})
          </h2>
          <p className="text-xs text-muted">
            Messages and support questions submitted via the Contact page.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, subject, message..."
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
          >
            <option value="">All Statuses</option>
            {QUERY_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : queries.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare className="w-10 h-10 text-muted mx-auto mb-3 opacity-60" />
            <h3 className="font-display text-lg font-bold text-dark">No customer queries found</h3>
            <p className="text-sm text-muted mt-1">
              Customer messages submitted on the Contact page will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Subject & Preview</th>
                    <th className="py-3.5 px-4">Submitted</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {queries.map((q) => {
                    const meta = getStatusMeta(q.status);
                    return (
                      <tr key={q._id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <p className={`text-dark ${q.status === 'new' ? 'font-bold' : 'font-medium'}`}>
                            {q.name}
                          </p>
                          <p className="text-xs text-muted">{q.email}</p>
                        </td>
                        <td className="py-3 px-4 max-w-md">
                          <p className={`text-dark truncate ${q.status === 'new' ? 'font-bold' : 'font-medium'}`}>
                            {q.subject}
                          </p>
                          <p className="text-xs text-muted truncate">{q.message}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-muted whitespace-nowrap">
                          {q.createdAt ? new Date(q.createdAt).toLocaleDateString('en-IN') : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={q.status}
                            disabled={updatingStatus}
                            onChange={(e) => handleStatusChange(q._id, e.target.value)}
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border-0 cursor-pointer ${meta.badge}`}
                          >
                            {QUERY_STATUSES.map((s) => (
                              <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openQueryDetail(q)}
                              className="p-2 rounded-lg text-muted hover:text-primary hover:bg-sage"
                              title="Read full message"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(q)}
                              className="p-2 rounded-lg text-muted hover:text-red-600 hover:bg-red-50"
                              title="Delete query"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden divide-y divide-gray-100">
              {queries.map((q) => {
                const meta = getStatusMeta(q.status);
                return (
                  <div key={q._id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-dark truncate">{q.subject}</p>
                        <p className="text-xs text-muted">{q.name} • {q.email}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${meta.badge}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted line-clamp-2">{q.message}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openQueryDetail(q)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-dark inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Read & Manage
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(q)}
                        className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-600 inline-flex items-center gap-1 ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {pagination.pages > 1 && (
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-muted">
            <span>Page {pagination.page} of {pagination.pages} ({pagination.total} queries)</span>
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

      {/* Query Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-primary text-white">
              <div className="min-w-0">
                <h3 className="font-display text-lg font-bold truncate">{selected.subject}</h3>
                <p className="text-xs text-white/75">
                  Received {selected.createdAt ? new Date(selected.createdAt).toLocaleString('en-IN') : ''}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-white/15">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div className="bg-ivory p-4 rounded-xl flex flex-wrap gap-4 justify-between">
                <div>
                  <p className="font-bold text-dark">{selected.name}</p>
                  <p className="text-xs text-muted flex items-center gap-1 mt-1"><Mail className="w-3.5 h-3.5" /> {selected.email}</p>
                  {selected.phone && <p className="text-xs text-muted flex items-center gap-1 mt-0.5"><Phone className="w-3.5 h-3.5" /> {selected.phone}</p>}
                </div>
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusMeta(selected.status).badge}`}>
                    {getStatusMeta(selected.status).label}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-muted mb-1.5">Full Message</p>
                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 text-dark whitespace-pre-wrap leading-relaxed">
                  {selected.message}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-muted mb-2">Quick Actions</p>
                <div className="flex flex-wrap gap-2">
                  {QUERY_STATUSES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => handleStatusChange(selected._id, s.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        selected.status === s.value
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-dark border-gray-200 hover:border-primary'
                      }`}
                    >
                      Mark {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-muted mb-1.5">
                  Internal Admin Notes
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add resolution notes or follow-up details..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={savingNotes}
                    onClick={handleSaveNotes}
                    className="btn-primary py-2 px-4 text-xs inline-flex items-center gap-1.5"
                  >
                    {savingNotes ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Customer Query"
        message={`Delete message from "${deleteTarget?.name}"?`}
        confirmLabel="Delete Query"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
