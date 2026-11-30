import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Eye,
  Trash2,
  Download,
  Calendar,
  Users,
  Mail,
  Phone,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CalendarCheck,
  Save,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  fetchAdminEnquiries,
  updateAdminEnquiryStatus,
  updateAdminEnquiryNotes,
  deleteAdminEnquiry,
} from '../../services/adminService';
import ConfirmModal from './ConfirmModal';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', badge: 'bg-amber-100 text-amber-800' },
  { value: 'contacted', label: 'Contacted', badge: 'bg-blue-100 text-blue-800' },
  { value: 'confirmed', label: 'Confirmed', badge: 'bg-emerald-100 text-emerald-800' },
  { value: 'rejected', label: 'Rejected', badge: 'bg-red-100 text-red-800' },
  { value: 'cancelled', label: 'Cancelled', badge: 'bg-gray-100 text-gray-700' },
];

function getStatusBadge(status) {
  return STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0];
}

export default function AdminEnquiries({ onStatsChanged }) {
  const [enquiries, setEnquiries] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminEnquiries({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        eventType: eventTypeFilter || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        sort: sortBy,
      });
      if (res?.success) {
        setEnquiries(res.data || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, eventTypeFilter, dateFrom, dateTo, sortBy]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const openDetail = (enquiry) => {
    setSelected(enquiry);
    setNotesDraft(enquiry.adminNotes || '');
  };

  const handleStatusChange = async (enquiryId, newStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await updateAdminEnquiryStatus(enquiryId, newStatus);
      toast.success(res.message || 'Status updated.');
      setEnquiries((prev) =>
        prev.map((e) => (e._id === enquiryId ? { ...e, status: newStatus } : e))
      );
      if (selected && selected._id === enquiryId) {
        setSelected((prev) => ({ ...prev, status: newStatus }));
      }
      onStatsChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSavingNotes(true);
    try {
      const res = await updateAdminEnquiryNotes(selected._id, notesDraft);
      toast.success(res.message || 'Notes saved.');
      setEnquiries((prev) =>
        prev.map((e) => (e._id === selected._id ? { ...e, adminNotes: notesDraft } : e))
      );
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
      const res = await deleteAdminEnquiry(deleteTarget._id);
      toast.success(res.message || 'Enquiry deleted.');
      setDeleteTarget(null);
      if (selected?._id === deleteTarget._id) setSelected(null);
      await loadEnquiries();
      onStatsChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete enquiry.');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    if (!enquiries.length) {
      toast.info('No enquiries on this page to export.');
      return;
    }
    const headers = [
      'Customer Name',
      'Email',
      'Phone',
      'Venue',
      'Event Type',
      'Event Date',
      'Guests',
      'Budget',
      'Status',
      'Submitted At',
    ];
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = enquiries.map((e) => [
      e.customerName,
      e.email,
      e.phone,
      e.venueId?.name || e.venueName || '',
      e.eventType,
      e.eventDate ? new Date(e.eventDate).toLocaleDateString('en-IN') : '',
      e.guestCount,
      e.budget || '',
      e.status,
      e.createdAt ? new Date(e.createdAt).toLocaleString('en-IN') : '',
    ]);
    const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `venuevista-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Enquiries exported to CSV.');
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-dark">
              Booking Enquiries ({pagination.total})
            </h2>
            <p className="text-xs text-muted">
              Review customer booking requests, update status, and record internal notes.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn-outline min-h-[40px] py-2 px-4 text-sm inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search customer, email, venue..."
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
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
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          <select
            value={eventTypeFilter}
            onChange={(e) => {
              setEventTypeFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
          >
            <option value="">All Event Types</option>
            {['Wedding', 'Engagement', 'Corporate Event', 'Birthday Party', 'Private Celebration', 'Conference', 'Reception'].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            title="Event date from"
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
          />

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
          >
            <option value="newest">Newest Submitted</option>
            <option value="oldest">Oldest Submitted</option>
            <option value="event_date_asc">Soonest Event Date</option>
            <option value="guests_desc">Most Guests</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarCheck className="w-10 h-10 text-muted mx-auto mb-3 opacity-60" />
            <h3 className="font-display text-lg font-bold text-dark">No enquiries found</h3>
            <p className="text-sm text-muted mt-1">Try adjusting your search or filter criteria.</p>
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Venue</th>
                    <th className="py-3.5 px-4">Event</th>
                    <th className="py-3.5 px-4">Event Date</th>
                    <th className="py-3.5 px-4">Guests / Budget</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Submitted</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {enquiries.map((enq) => {
                    const st = getStatusBadge(enq.status);
                    return (
                      <tr key={enq._id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-dark">{enq.customerName}</p>
                          <p className="text-xs text-muted">{enq.email}</p>
                          {enq.phone && <p className="text-xs text-muted">{enq.phone}</p>}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-dark">{enq.venueId?.name || enq.venueName || '—'}</p>
                          {enq.venueId?.location && (
                            <p className="text-xs text-muted">{enq.venueId.location}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-dark">{enq.eventType}</td>
                        <td className="py-3 px-4 text-muted whitespace-nowrap">
                          {enq.eventDate ? new Date(enq.eventDate).toLocaleDateString('en-IN') : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-dark font-medium">{enq.guestCount} guests</p>
                          {enq.budget && <p className="text-xs text-muted">{enq.budget}</p>}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={enq.status}
                            disabled={updatingStatus}
                            onChange={(e) => handleStatusChange(enq._id, e.target.value)}
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border-0 cursor-pointer ${st.badge}`}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-xs text-muted whitespace-nowrap">
                          {enq.createdAt ? new Date(enq.createdAt).toLocaleDateString('en-IN') : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openDetail(enq)}
                              className="p-2 rounded-lg text-muted hover:text-primary hover:bg-sage transition-colors"
                              title="View full enquiry"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(enq)}
                              className="p-2 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete enquiry"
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

            {/* Mobile Cards */}
            <div className="lg:hidden divide-y divide-gray-100">
              {enquiries.map((enq) => {
                const st = getStatusBadge(enq.status);
                return (
                  <div key={enq._id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-dark">{enq.customerName}</p>
                        <p className="text-xs text-muted">{enq.venueId?.name || enq.venueName}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.badge}`}>
                        {st.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted">
                      <span className="inline-flex items-center gap-1"><Calendar className="w-3 h-3" /> {enq.eventDate ? new Date(enq.eventDate).toLocaleDateString('en-IN') : '—'}</span>
                      <span className="inline-flex items-center gap-1"><Users className="w-3 h-3" /> {enq.guestCount} guests</span>
                      <span>{enq.eventType}</span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openDetail(enq)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-dark inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> View & Manage
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(enq)}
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
            <span>Page {pagination.page} of {pagination.pages} ({pagination.total} enquiries)</span>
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

      {/* Enquiry Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-primary text-white">
              <div>
                <h3 className="font-display text-lg font-bold">Booking Enquiry Details</h3>
                <p className="text-xs text-white/75">
                  Submitted {selected.createdAt ? new Date(selected.createdAt).toLocaleString('en-IN') : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-ivory p-4 rounded-xl">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted mb-1">Customer</p>
                  <p className="font-bold text-dark">{selected.customerName}</p>
                  <p className="text-xs text-muted flex items-center gap-1 mt-1"><Mail className="w-3.5 h-3.5" /> {selected.email}</p>
                  {selected.phone && <p className="text-xs text-muted flex items-center gap-1 mt-0.5"><Phone className="w-3.5 h-3.5" /> {selected.phone}</p>}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted mb-1">Venue & Event</p>
                  <p className="font-bold text-dark">{selected.venueId?.name || selected.venueName}</p>
                  <p className="text-xs text-muted mt-1">{selected.eventType} • {selected.guestCount} guests</p>
                  <p className="text-xs text-muted mt-0.5">
                    Date: {selected.eventDate ? new Date(selected.eventDate).toLocaleDateString('en-IN') : '—'}
                    {selected.budget ? ` • Budget: ${selected.budget}` : ''}
                  </p>
                </div>
              </div>

              {selected.message && (
                <div>
                  <p className="text-xs font-semibold uppercase text-muted mb-1.5">Customer Message</p>
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 text-dark whitespace-pre-wrap">
                    {selected.message}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase text-muted mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => handleStatusChange(selected._id, opt.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        selected.status === opt.value
                          ? 'bg-primary text-white border-primary shadow-sm'
                          : 'bg-white text-dark border-gray-200 hover:border-primary'
                      }`}
                    >
                      {opt.label}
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
                  placeholder="Add follow-up notes, call summary, or pricing discussion..."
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
        title="Delete Enquiry"
        message={`Delete enquiry from "${deleteTarget?.customerName}"? This cannot be undone.`}
        confirmLabel="Delete Enquiry"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
