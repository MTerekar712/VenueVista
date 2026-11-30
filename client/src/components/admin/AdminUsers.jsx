import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Eye,
  ShieldCheck,
  UserCheck,
  UserX,
  Users as UsersIcon,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  fetchAdminUsers,
  fetchAdminUserById,
  toggleAdminUserStatus,
} from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from './ConfirmModal';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [detailLoading, setDetailLoading] = useState(false);
  const [userDetail, setUserDetail] = useState(null);

  const [statusTarget, setStatusTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminUsers({
        page,
        limit: 10,
        search: search.trim() || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
      });
      if (res?.success) {
        setUsers(res.data || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openUserDetail = async (userId) => {
    setDetailLoading(true);
    setUserDetail({ loading: true });
    try {
      const res = await fetchAdminUserById(userId);
      if (res?.success) {
        setUserDetail(res.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load user details.');
      setUserDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConfirmToggle = async () => {
    if (!statusTarget) return;
    const nextActive = !statusTarget.isActive;
    setToggling(true);
    try {
      const res = await toggleAdminUserStatus(statusTarget._id, nextActive);
      toast.success(res.message || 'User status updated.');
      setUsers((prev) =>
        prev.map((u) => (u._id === statusTarget._id ? { ...u, isActive: nextActive } : u))
      );
      if (userDetail?.user?._id === statusTarget._id) {
        setUserDetail((prev) => ({
          ...prev,
          user: { ...prev.user, isActive: nextActive },
        }));
      }
      setStatusTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status.');
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-dark">
            Registered Users ({pagination.total})
          </h2>
          <p className="text-xs text-muted">
            View user accounts, enquiry activity, and manage account access. Passwords are never exposed.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, phone..."
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
          >
            <option value="">All Account Statuses</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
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
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <UsersIcon className="w-10 h-10 text-muted mx-auto mb-3 opacity-60" />
            <h3 className="font-display text-lg font-bold text-dark">No users found</h3>
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-3.5 px-4">User</th>
                    <th className="py-3.5 px-4">Auth Provider</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Enquiries</th>
                    <th className="py-3.5 px-4">Registered</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {users.map((u) => {
                    const isSelf = u._id === currentUser?._id;
                    return (
                      <tr key={u._id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-sage text-primary flex items-center justify-center font-bold text-xs shrink-0">
                              {u.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-dark truncate">
                                {u.name} {isSelf && <span className="text-xs text-gold font-normal">(You)</span>}
                              </p>
                              <p className="text-xs text-muted truncate">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 capitalize text-xs text-muted">{u.authProvider || 'local'}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              u.role === 'admin'
                                ? 'bg-gold/20 text-dark'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {u.role === 'admin' && <ShieldCheck className="w-3 h-3 text-gold" />}
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              u.isActive
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-dark font-medium tabular-nums">
                          {u.enquiriesCount ?? 0}
                        </td>
                        <td className="py-3 px-4 text-xs text-muted whitespace-nowrap">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openUserDetail(u._id)}
                              className="p-2 rounded-lg text-muted hover:text-primary hover:bg-sage"
                              title="View user details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => setStatusTarget(u)}
                              title={
                                isSelf
                                  ? 'Cannot disable your own account'
                                  : u.isActive
                                    ? 'Disable account'
                                    : 'Enable account'
                              }
                              className={`p-2 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                                u.isActive
                                  ? 'text-muted hover:text-red-600 hover:bg-red-50'
                                  : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                            >
                              {u.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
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
              {users.map((u) => {
                const isSelf = u._id === currentUser?._id;
                return (
                  <div key={u._id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-dark">{u.name}</p>
                        <p className="text-xs text-muted">{u.email}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted">
                      <span className="capitalize">Role: <strong>{u.role}</strong></span>
                      <span>Enquiries: <strong>{u.enquiriesCount ?? 0}</strong></span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openUserDetail(u._id)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-dark inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => setStatusTarget(u)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 ml-auto ${
                            u.isActive
                              ? 'border-red-200 text-red-600'
                              : 'border-emerald-200 text-emerald-700'
                          }`}
                        >
                          {u.isActive ? 'Disable' : 'Enable'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {pagination.pages > 1 && (
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-muted">
            <span>Page {pagination.page} of {pagination.pages} ({pagination.total} users)</span>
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

      {/* User Details Modal */}
      {userDetail && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-primary text-white">
              <h3 className="font-display text-lg font-bold">User Account Details</h3>
              <button type="button" onClick={() => setUserDetail(null)} className="p-1.5 rounded-lg hover:bg-white/15">
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailLoading || userDetail.loading ? (
              <div className="p-10 text-center text-sm text-muted">Loading user details…</div>
            ) : (
              <div className="p-6 overflow-y-auto space-y-5 text-sm">
                <div className="bg-ivory p-4 rounded-xl flex flex-wrap justify-between gap-4">
                  <div>
                    <p className="font-bold text-dark text-base">{userDetail.user.name}</p>
                    <p className="text-xs text-muted flex items-center gap-1 mt-1">
                      <Mail className="w-3.5 h-3.5" /> {userDetail.user.email}
                    </p>
                    {userDetail.user.phone && (
                      <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                        <Phone className="w-3.5 h-3.5" /> {userDetail.user.phone}
                      </p>
                    )}
                  </div>
                  <div className="text-right text-xs space-y-1">
                    <p>Role: <strong className="uppercase">{userDetail.user.role}</strong></p>
                    <p>Status: <strong>{userDetail.user.isActive ? 'Active' : 'Disabled'}</strong></p>
                    <p>Saved Venues: <strong>{userDetail.user.savedVenues?.length || 0}</strong></p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2 flex items-center gap-1.5">
                    <CalendarCheck className="w-4 h-4 text-primary" />
                    Submitted Enquiries ({userDetail.enquiries?.length || 0})
                  </h4>
                  {!userDetail.enquiries?.length ? (
                    <p className="text-xs text-muted bg-gray-50 p-4 rounded-xl">No enquiries submitted by this user.</p>
                  ) : (
                    <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                      {userDetail.enquiries.map((e) => (
                        <div key={e._id} className="p-3 flex items-center justify-between gap-3 text-xs">
                          <div>
                            <p className="font-semibold text-dark">{e.venueName || 'Venue'}</p>
                            <p className="text-muted">
                              {e.eventType} • {e.guestCount} guests •{' '}
                              {e.eventDate ? new Date(e.eventDate).toLocaleDateString('en-IN') : ''}
                            </p>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-sage text-primary font-semibold capitalize">
                            {e.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(statusTarget)}
        title={statusTarget?.isActive ? 'Disable User Account' : 'Enable User Account'}
        message={
          statusTarget?.isActive
            ? `Disable "${statusTarget?.email}"? They will no longer be able to sign in or access protected routes.`
            : `Re-enable "${statusTarget?.email}" so they can sign in again?`
        }
        confirmLabel={statusTarget?.isActive ? 'Disable Account' : 'Enable Account'}
        variant={statusTarget?.isActive ? 'danger' : 'primary'}
        loading={toggling}
        onCancel={() => setStatusTarget(null)}
        onConfirm={handleConfirmToggle}
      />
    </div>
  );
}
