import React, { useState } from 'react';
import { Search, SlidersHorizontal, X, Navigation, Loader2, MapPin } from 'lucide-react';
import useUserLocation from '../hooks/useUserLocation';
import { AnimatedCounter } from './MotionPrimitives';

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

const radiusOptions = [
  { value: '5', label: 'Within 5 km' },
  { value: '10', label: 'Within 10 km' },
  { value: '25', label: 'Within 25 km' },
  { value: '50', label: 'Within 50 km' },
  { value: '', label: 'Any distance (sorted)' },
];

const baseSortOptions = [
  { value: '', label: 'Default' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating_desc', label: 'Rating: High to Low' },
  { value: 'newest', label: 'Newest' },
];

export default function FilterPanel({ filters, onFilterChange, totalCount, onToggleFavorites, favoritesOnly }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isLocating, errorMessage: locationError, requestLocation, clearLocation } = useUserLocation();

  const hasGeoActive = Boolean(filters.lat && filters.lng);

  const sortOptions = hasGeoActive
    ? [{ value: 'distance', label: 'Nearest First' }, ...baseSortOptions]
    : baseSortOptions;

  const handleChange = (key, value) => {
    const next = { ...filters, [key]: value };
    // If user manually selects a location, keep nearby optional or let them filter freely
    onFilterChange(next);
  };

  const handleUseMyLocation = () => {
    requestLocation((coords) => {
      onFilterChange({
        ...filters,
        lat: String(coords.lat),
        lng: String(coords.lng),
        radius: filters.radius || '25',
        sort: 'distance',
        location: '',
      });
    });
  };

  const handleClearGeo = () => {
    clearLocation();
    onFilterChange({
      ...filters,
      lat: '',
      lng: '',
      radius: '',
      sort: filters.sort === 'distance' ? '' : filters.sort,
    });
  };

  const resetFilters = () => {
    clearLocation();
    onFilterChange({
      search: '',
      location: '',
      eventType: '',
      venueType: '',
      minCapacity: '',
      maxCapacity: '',
      maxBudget: '',
      sort: '',
      lat: '',
      lng: '',
      radius: '',
    });
    if (favoritesOnly) onToggleFavorites();
  };

  const activeFilterCount = Object.entries(filters).filter(
    ([key, val]) => val && val !== '' && !['sort', 'lat', 'lng', 'radius'].includes(key)
  ).length + (favoritesOnly ? 1 : 0) + (hasGeoActive ? 1 : 0);

  const filterContent = (
    <div className="space-y-4">
      {/* Search + Use My Location bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search venue name or area..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 min-h-[44px] border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!hasGeoActive ? (
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={isLocating}
              className="btn-outline py-2.5 px-4 text-sm min-h-[44px] flex items-center justify-center gap-2 w-full sm:w-auto disabled:opacity-60"
            >
              {isLocating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Finding venues near you...
                </>
              ) : (
                <>
                  <Navigation className="w-4 h-4" />
                  Use my location
                </>
              )}
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sage text-primary text-xs font-semibold min-h-[44px]">
                <MapPin className="w-3.5 h-3.5" />
                Nearby venues found
              </span>
              <select
                aria-label="Nearby radius"
                value={filters.radius || ''}
                onChange={(e) => handleChange('radius', e.target.value)}
                className="px-3 py-2.5 min-h-[44px] border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary cursor-pointer"
              >
                {radiusOptions.map((opt) => (
                  <option key={opt.label} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleClearGeo}
                className="px-3 py-2.5 min-h-[44px] text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg border border-red-200 transition-colors"
              >
                Disable location
              </button>
            </div>
          )}
        </div>
      </div>

      {locationError && (
        <div className="text-xs sm:text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5">
          {locationError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select
          value={filters.location || ''}
          onChange={(e) => handleChange('location', e.target.value)}
          className="w-full px-3 py-2.5 min-h-[44px] border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
        >
          <option value="">All Locations</option>
          {locations.slice(1).map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>

        <select
          value={filters.eventType || ''}
          onChange={(e) => handleChange('eventType', e.target.value)}
          className="w-full px-3 py-2.5 min-h-[44px] border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
        >
          <option value="">All Events</option>
          {eventTypes.slice(1).map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <select
          value={filters.venueType || ''}
          onChange={(e) => handleChange('venueType', e.target.value)}
          className="w-full px-3 py-2.5 min-h-[44px] border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
        >
          <option value="">All Venue Types</option>
          {venueTypes.slice(1).map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <select
          value={filters.sort || ''}
          onChange={(e) => handleChange('sort', e.target.value)}
          className="w-full px-3 py-2.5 min-h-[44px] border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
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
            className="w-full px-3 py-2.5 min-h-[44px] border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
          <span className="text-muted text-sm">-</span>
          <input
            type="number"
            placeholder="Max guests"
            value={filters.maxCapacity || ''}
            onChange={(e) => handleChange('maxCapacity', e.target.value)}
            min="0"
            className="w-full px-3 py-2.5 min-h-[44px] border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>

        <input
          type="number"
          placeholder="Max budget (₹)"
          value={filters.maxBudget || ''}
          onChange={(e) => handleChange('maxBudget', e.target.value)}
          min="0"
          className="w-full px-3 py-2.5 min-h-[44px] border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />

        <div className="flex items-center gap-4 min-h-[44px]">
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
          {hasGeoActive && (
            <FilterTag
              label={filters.radius ? `Within ${filters.radius} km` : 'Nearby'}
              onRemove={handleClearGeo}
            />
          )}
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
          <AnimatedCounter value={totalCount} /> {totalCount === 1 ? 'venue' : 'venues'} found
        </p>
      </div>
    </div>
  );

  return (
    <div className="mb-8">
      <div className="lg:hidden mb-4 flex gap-2">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex-1 flex items-center gap-2 btn-outline py-2.5 px-4 text-sm min-h-[44px] justify-center"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={hasGeoActive ? handleClearGeo : handleUseMyLocation}
          disabled={isLocating}
          className={`px-3.5 py-2.5 rounded-lg text-sm font-medium min-h-[44px] flex items-center gap-1.5 border transition-colors ${
            hasGeoActive
              ? 'bg-primary text-white border-primary'
              : 'border-primary text-primary hover:bg-primary hover:text-white'
          }`}
          title={hasGeoActive ? 'Disable nearby filter' : 'Find venues near me'}
        >
          {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
          <span className="hidden xs:inline">{hasGeoActive ? 'Nearby On' : 'Near Me'}</span>
        </button>
      </div>

      <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        {filterContent}
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white rounded-xl shadow-sm border border-gray-100 p-4 mt-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-lg font-semibold">Filters</h3>
            <button onClick={() => setMobileOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Close filters">
              <X className="w-5 h-5" />
            </button>
          </div>
          {filterContent}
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
