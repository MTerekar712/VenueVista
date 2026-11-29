import React, { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

const locations = [
  'All Locations', 'Bandra West', 'Andheri West', 'Andheri East', 'Thane West',
  'Navi Mumbai', 'Powai', 'Lonavala', 'Alibaug', 'Karjat', 'Juhu', 'Panvel',
  'Goregaon', 'Mulund',
];

const eventTypes = [
  'All Events', 'Wedding', 'Engagement', 'Corporate Event', 'Birthday Party',
  'Private Celebration', 'Conference',
];

const venueTypes = [
  'All Venues', 'Banquet Hall', 'Resort', 'Lawn/Farmhouse', 'Hotel', 'Rooftop',
  'Convention Centre',
];

const sortOptions = [
  { value: '', label: 'Default' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating_desc', label: 'Rating: High to Low' },
  { value: 'newest', label: 'Newest' },
];

export default function FilterPanel({ filters, onFilterChange, totalCount, onToggleFavorites, favoritesOnly }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const resetFilters = () => {
    onFilterChange({
      search: '',
      location: '',
      eventType: '',
      venueType: '',
      minCapacity: '',
      maxCapacity: '',
      maxBudget: '',
      sort: '',
    });
    if (favoritesOnly) onToggleFavorites();
  };

  const activeFilterCount = Object.entries(filters).filter(
    ([key, val]) => val && val !== '' && key !== 'sort'
  ).length + (favoritesOnly ? 1 : 0);

  const FilterContent = () => (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          type="text"
          placeholder="Search venue name..."
          value={filters.search || ''}
          onChange={(e) => handleChange('search', e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select
          value={filters.location || ''}
          onChange={(e) => handleChange('location', e.target.value)}
          className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
        >
          <option value="">All Locations</option>
          {locations.slice(1).map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>

        <select
          value={filters.eventType || ''}
          onChange={(e) => handleChange('eventType', e.target.value)}
          className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
        >
          <option value="">All Events</option>
          {eventTypes.slice(1).map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <select
          value={filters.venueType || ''}
          onChange={(e) => handleChange('venueType', e.target.value)}
          className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
        >
          <option value="">All Venue Types</option>
          {venueTypes.slice(1).map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <select
          value={filters.sort || ''}
          onChange={(e) => handleChange('sort', e.target.value)}
          className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min guests"
            value={filters.minCapacity || ''}
            onChange={(e) => handleChange('minCapacity', e.target.value)}
            min="0"
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
          <span className="text-muted text-sm">-</span>
          <input
            type="number"
            placeholder="Max guests"
            value={filters.maxCapacity || ''}
            onChange={(e) => handleChange('maxCapacity', e.target.value)}
            min="0"
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>

        <input
          type="number"
          placeholder="Max budget (₹)"
          value={filters.maxBudget || ''}
          onChange={(e) => handleChange('maxBudget', e.target.value)}
          min="0"
          className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={!!favoritesOnly}
              onChange={onToggleFavorites}
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm font-medium text-dark">Favorites only</span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          {filters.location && (
            <FilterTag label={filters.location} onRemove={() => handleChange('location', '')} />
          )}
          {filters.eventType && (
            <FilterTag label={filters.eventType} onRemove={() => handleChange('eventType', '')} />
          )}
          {filters.venueType && (
            <FilterTag label={filters.venueType} onRemove={() => handleChange('venueType', '')} />
          )}
          {filters.search && (
            <FilterTag label={`"${filters.search}"`} onRemove={() => handleChange('search', '')} />
          )}
          {favoritesOnly && (
            <FilterTag label="Favorites" onRemove={onToggleFavorites} />
          )}
          {activeFilterCount > 0 && (
            <button
              onClick={resetFilters}
              className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
            >
              Reset all
            </button>
          )}
        </div>
        <p className="text-sm text-muted">
          {totalCount} {totalCount === 1 ? 'venue' : 'venues'} found
        </p>
      </div>
    </div>
  );

  return (
    <div className="mb-8">
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex items-center gap-2 btn-outline py-2.5 px-4 text-sm w-full justify-center"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <FilterContent />
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white rounded-xl shadow-sm border border-gray-100 p-4 mt-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-lg font-semibold">Filters</h3>
            <button onClick={() => setMobileOpen(false)} className="p-1 hover:bg-gray-100 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>
          <FilterContent />
        </div>
      )}
    </div>
  );
}

function FilterTag({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1.5 bg-sage text-primary text-xs font-medium px-3 py-1.5 rounded-full">
      {label}
      <button onClick={onRemove} className="hover:text-red-500 transition-colors" aria-label={`Remove ${label} filter`}>
        <X className="w-3 h-3" />
      </button>
    </span>
  );
}
