import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  Power,
  Star,
  MapPin,
  Users,
  X,
  Loader2,
  Building2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  fetchAdminVenues,
  createAdminVenue,
  updateAdminVenue,
  toggleAdminVenueStatus,
  deleteAdminVenue,
} from '../../services/adminService';
import { formatPrice } from '../../utils/validation';
import ConfirmModal from './ConfirmModal';
import { getVenueCoverImage, handleVenueImageError } from '../../utils/venueImages';

const VENUE_TYPES = ['Banquet Hall', 'Resort', 'Lawn/Farmhouse', 'Hotel', 'Rooftop', 'Convention Centre'];
const EVENT_TYPE_OPTIONS = [
  'Wedding',
  'Engagement',
  'Corporate Event',
  'Birthday Party',
  'Private Celebration',
  'Conference',
  'Reception',
];
const SPACE_TYPES = ['Indoor', 'Outdoor', 'Both'];

const EMPTY_FORM = {
  name: '',
  description: '',
  location: '',
  city: 'Mumbai',
  address: '',
  latitude: '',
  longitude: '',
  venueType: 'Banquet Hall',
  eventTypes: ['Wedding'],
  capacityMin: 50,
  capacityMax: 300,
  startingPrice: 100000,
  priceDescription: '',
  amenitiesText: 'AC, Catering, Valet Parking, WiFi',
  parkingAvailable: true,
  spaceType: 'Both',
  imagesText: '',
  contactPhone: '',
  contactEmail: '',
  googlePlaceId: '',
  rating: 4.5,
  featured: false,
  status: 'active',
};

export default function AdminVenues({ onStatsChanged }) {
  const [venues, setVenues] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [venueTypeFilter, setVenueTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingVenue, setEditingVenue] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [viewingVenue, setViewingVenue] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadVenues = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminVenues({
        page,
        limit: 8,
        search: search.trim() || undefined,
        venueType: venueTypeFilter || undefined,
        status: statusFilter || undefined,
        sort: sortBy,
      });
      if (res?.success) {
        setVenues(res.data || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load venues.');
    } finally {
      setLoading(false);
    }
  }, [page, search, venueTypeFilter, statusFilter, sortBy]);

  useEffect(() => {
    loadVenues();
  }, [loadVenues]);

  const openCreateModal = () => {
    setEditingVenue(null);
    setFormData(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEditModal = (venue) => {
    setEditingVenue(venue);
    setFormData({
      name: venue.name || '',
      description: venue.description || '',
      location: venue.location || '',
      city: venue.city || 'Mumbai',
      address: venue.address || '',
      latitude: venue.latitude ?? '',
      longitude: venue.longitude ?? '',
      venueType: venue.venueType || 'Banquet Hall',
      eventTypes: Array.isArray(venue.eventTypes) ? venue.eventTypes : [],
      capacityMin: venue.capacityMin ?? 50,
      capacityMax: venue.capacityMax ?? 300,
      startingPrice: venue.startingPrice ?? 0,
      priceDescription: venue.priceDescription || '',
      amenitiesText: Array.isArray(venue.amenities) ? venue.amenities.join(', ') : '',
      parkingAvailable: venue.parkingAvailable !== false,
      spaceType: venue.spaceType || 'Both',
      imagesText: Array.isArray(venue.images) ? venue.images.join('\n') : '',
      contactPhone: venue.contactPhone || '',
      contactEmail: venue.contactEmail || '',
      googlePlaceId: venue.googlePlaceId || '',
      rating: venue.rating ?? 4.5,
      featured: Boolean(venue.featured),
      status: venue.status === 'inactive' ? 'inactive' : 'active',
    });
    setFormOpen(true);
  };

  const toggleEventType = (type) => {
    setFormData((prev) => {
      const exists = prev.eventTypes.includes(type);
      return {
        ...prev,
        eventTypes: exists
          ? prev.eventTypes.filter((t) => t !== type)
          : [...prev.eventTypes, type],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.location.trim() || !formData.city.trim() || !formData.description.trim()) {
      toast.error('Please fill in Venue Name, Location, City, and Description.');
      return;
    }
    const minCap = Number(formData.capacityMin);
    const maxCap = Number(formData.capacityMax);
    const price = Number(formData.startingPrice);
    if (!Number.isFinite(minCap) || minCap < 1 || !Number.isFinite(maxCap) || maxCap < minCap) {
      toast.error('Please enter valid guest capacities (Max >= Min >= 1).');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      toast.error('Please enter a valid non-negative starting price.');
      return;
    }

    const images = formData.imagesText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const amenities = formData.amenitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      city: formData.city.trim(),
      address: formData.address.trim(),
      latitude: formData.latitude === '' ? null : Number(formData.latitude),
      longitude: formData.longitude === '' ? null : Number(formData.longitude),
      venueType: formData.venueType,
      eventTypes: formData.eventTypes,
      capacityMin: minCap,
      capacityMax: maxCap,
      startingPrice: price,
      priceDescription: formData.priceDescription.trim(),
      amenities,
      parkingAvailable: Boolean(formData.parkingAvailable),
      spaceType: formData.spaceType,
      images,
      contactPhone: formData.contactPhone.trim(),
      contactEmail: formData.contactEmail.trim(),
      googlePlaceId: formData.googlePlaceId.trim() || null,
      rating: formData.rating === '' ? undefined : Number(formData.rating),
      featured: Boolean(formData.featured),
      status: formData.status,
    };

    setSaving(true);
    try {
      if (editingVenue) {
        const res = await updateAdminVenue(editingVenue._id, payload);
        toast.success(res.message || 'Venue updated.');
      } else {
        const res = await createAdminVenue(payload);
        toast.success(res.message || 'Venue created.');
      }
      setFormOpen(false);
      await loadVenues();
      onStatsChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save venue.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (venue) => {
    const nextStatus = venue.status === 'inactive' ? 'active' : 'inactive';
    try {
      const res = await toggleAdminVenueStatus(venue._id, nextStatus);
      toast.success(res.message || `Venue ${nextStatus}.`);
      setVenues((prev) =>
        prev.map((v) => (v._id === venue._id ? { ...v, status: nextStatus } : v))
      );
      onStatsChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update venue status.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAdminVenue(deleteTarget._id);
      toast.success(res.message || 'Venue deleted.');
      setDeleteTarget(null);
      await loadVenues();
      onStatsChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete venue.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-dark">
              All Venues ({pagination.total})
            </h2>
            <p className="text-xs text-muted">
              Add, edit, activate/deactivate, or remove listed venues.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-primary min-h-[42px] py-2 px-4 text-sm inline-flex items-center justify-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add New Venue
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, area, city..."
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <select
            value={venueTypeFilter}
            onChange={(e) => {
              setVenueTypeFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
          >
            <option value="">All Venue Types</option>
            {VENUE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
          >
            <option value="newest">Newest First</option>
            <option value="name_asc">Name (A–Z)</option>
            <option value="price_asc">Price (Low to High)</option>
            <option value="price_desc">Price (High to Low)</option>
            <option value="rating_desc">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Table / Cards */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : venues.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 className="w-10 h-10 text-muted mx-auto mb-3 opacity-60" />
            <h3 className="font-display text-lg font-bold text-dark">No venues found</h3>
            <p className="text-sm text-muted mt-1">Try adjusting your search or filters, or add a new venue.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-3.5 px-4">Venue</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Capacity</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Google Rating</th>
                    <th className="py-3.5 px-4">Created</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {venues.map((v) => {
                    const isActive = v.status !== 'inactive';
                    return (
                      <tr key={v._id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={getVenueCoverImage(v)}
                              alt={v.name}
                              className="w-12 h-10 rounded-lg object-cover shrink-0 bg-gray-100"
                              onError={e => handleVenueImageError(e, v.venueType)}
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-dark truncate max-w-[180px]">{v.name}</p>
                              {v.featured && (
                                <span className="text-[10px] font-semibold text-gold uppercase tracking-wider">
                                  Featured
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted">
                          {v.location}{v.city ? `, ${v.city}` : ''}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-sage text-primary">
                            {v.venueType}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted tabular-nums">
                          {v.capacityMin}–{v.capacityMax}
                        </td>
                        <td className="py-3 px-4 font-semibold text-dark tabular-nums">
                          {formatPrice(v.startingPrice)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-muted">
                          {v.googleRating != null ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-dark">
                              <Star className="w-3.5 h-3.5 text-gold fill-gold" />
                              {Number(v.googleRating).toFixed(1)}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-muted whitespace-nowrap">
                          {v.createdAt ? new Date(v.createdAt).toLocaleDateString('en-IN') : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingVenue(v)}
                              title="View details"
                              className="p-2 rounded-lg text-muted hover:text-primary hover:bg-sage transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(v)}
                              title="Edit venue"
                              className="p-2 rounded-lg text-muted hover:text-primary hover:bg-sage transition-colors"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(v)}
                              title={isActive ? 'Deactivate venue' : 'Activate venue'}
                              className={`p-2 rounded-lg transition-colors ${
                                isActive
                                  ? 'text-emerald-600 hover:bg-amber-50 hover:text-amber-700'
                                  : 'text-gray-400 hover:bg-emerald-50 hover:text-emerald-600'
                              }`}
                            >
                              <Power className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(v)}
                              title="Delete venue"
                              className="p-2 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors"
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
              {venues.map((v) => {
                const isActive = v.status !== 'inactive';
                return (
                  <div key={v._id} className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={getVenueCoverImage(v)}
                        alt={v.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-100"
                        onError={e => handleVenueImageError(e, v.venueType)}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display font-bold text-dark truncate">{v.name}</p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                              isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          {v.location}, {v.city}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                          <span className="font-semibold text-primary">{formatPrice(v.startingPrice)}</span>
                          <span className="text-muted flex items-center gap-1">
                            <Users className="w-3 h-3" /> {v.capacityMin}–{v.capacityMax}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-sage text-primary">{v.venueType}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setViewingVenue(v)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-dark hover:bg-gray-50 inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(v)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-dark hover:bg-gray-50 inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(v)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-dark hover:bg-gray-50 inline-flex items-center gap-1"
                      >
                        <Power className="w-3.5 h-3.5" /> {isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(v)}
                        className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 inline-flex items-center gap-1 ml-auto"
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

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-muted">
            <span>
              Page {pagination.page} of {pagination.pages} ({pagination.total} venues)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-lg border border-gray-200 bg-white disabled:opacity-40 hover:bg-gray-100"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
                className="p-2 rounded-lg border border-gray-200 bg-white disabled:opacity-40 hover:bg-gray-100"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Venue Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-primary text-white">
              <h3 className="font-display text-lg font-bold">
                {editingVenue ? `Edit Venue: ${editingVenue.name}` : 'Add New Venue'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Venue Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Venue Type *
                  </label>
                  <select
                    value={formData.venueType}
                    onChange={(e) => setFormData((p) => ({ ...p, venueType: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  >
                    {VENUE_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Location / Area *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bandra West"
                    value={formData.location}
                    onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Space Type
                  </label>
                  <select
                    value={formData.spaceType}
                    onChange={(e) => setFormData((p) => ({ ...p, spaceType: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  >
                    {SPACE_TYPES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="19.0760"
                    value={formData.latitude}
                    onChange={(e) => setFormData((p) => ({ ...p, latitude: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="72.8777"
                    value={formData.longitude}
                    onChange={(e) => setFormData((p) => ({ ...p, longitude: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Min Guests *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.capacityMin}
                    onChange={(e) => setFormData((p) => ({ ...p, capacityMin: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Max Guests *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.capacityMax}
                    onChange={(e) => setFormData((p) => ({ ...p, capacityMax: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Starting Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.startingPrice}
                    onChange={(e) => setFormData((p) => ({ ...p, startingPrice: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Rating (0–5)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={formData.rating}
                    onChange={(e) => setFormData((p) => ({ ...p, rating: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Price Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Per day rental including basic lighting & chairs"
                  value={formData.priceDescription}
                  onChange={(e) => setFormData((p) => ({ ...p, priceDescription: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Supported Event Types
                </label>
                <div className="flex flex-wrap gap-2">
                  {EVENT_TYPE_OPTIONS.map((type) => {
                    const selected = formData.eventTypes.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleEventType(type)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-dark border-gray-200 hover:border-primary'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Amenities (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.amenitiesText}
                  onChange={(e) => setFormData((p) => ({ ...p, amenitiesText: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Image URLs (one per line)
                </label>
                <textarea
                  rows={3}
                  placeholder="https://images.unsplash.com/..."
                  value={formData.imagesText}
                  onChange={(e) => setFormData((p) => ({ ...p, imagesText: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData((p) => ({ ...p, contactPhone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData((p) => ({ ...p, contactEmail: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Google Place ID
                  </label>
                  <input
                    type="text"
                    value={formData.googlePlaceId}
                    onChange={(e) => setFormData((p) => ({ ...p, googlePlaceId: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-dark cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.parkingAvailable}
                    onChange={(e) => setFormData((p) => ({ ...p, parkingAvailable: e.target.checked }))}
                    className="rounded border-gray-300 text-primary"
                  />
                  Parking Available
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-dark cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData((p) => ({ ...p, featured: e.target.checked }))}
                    className="rounded border-gray-300 text-primary"
                  />
                  Featured Venue
                </label>
                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-xs font-semibold uppercase text-muted">Status:</span>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-dark hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary py-2.5 px-6 text-sm inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingVenue ? 'Save Changes' : 'Create Venue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Venue Details Modal */}
      {viewingVenue && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-dark">{viewingVenue.name}</h3>
              <button
                type="button"
                onClick={() => setViewingVenue(null)}
                className="p-1.5 rounded-lg text-muted hover:text-dark hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-sm">
              {viewingVenue.images?.[0] && (
                <img
                  src={viewingVenue.images[0]}
                  alt={viewingVenue.name}
                  className="w-full h-52 object-cover rounded-xl"
                  onError={e => handleVenueImageError(e, viewingVenue.venueType)}
                />
              )}
              <div className="grid grid-cols-2 gap-3 text-xs bg-ivory p-4 rounded-xl">
                <div><span className="text-muted">Location:</span> <strong>{viewingVenue.location}, {viewingVenue.city}</strong></div>
                <div><span className="text-muted">Type:</span> <strong>{viewingVenue.venueType}</strong></div>
                <div><span className="text-muted">Capacity:</span> <strong>{viewingVenue.capacityMin}–{viewingVenue.capacityMax} guests</strong></div>
                <div><span className="text-muted">Starting Price:</span> <strong>{formatPrice(viewingVenue.startingPrice)}</strong></div>
                <div><span className="text-muted">Space:</span> <strong>{viewingVenue.spaceType || 'Both'}</strong></div>
                <div><span className="text-muted">Status:</span> <strong className="capitalize">{viewingVenue.status || 'active'}</strong></div>
              </div>
              <p className="text-dark/85 leading-relaxed">{viewingVenue.description}</p>
              {viewingVenue.amenities?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase text-muted mb-1.5">Amenities</p>
                  <div className="flex flex-wrap gap-1.5">
                    {viewingVenue.amenities.map((a) => (
                      <span key={a} className="px-2.5 py-1 rounded-full bg-sage text-primary text-xs">{a}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Venue"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}"? Existing enquiries referencing this venue will lose their venue link.`}
        confirmLabel="Delete Venue"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
