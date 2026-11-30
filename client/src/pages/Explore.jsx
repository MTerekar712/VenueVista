import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterPanel from '../components/FilterPanel';
import VenueGrid from '../components/VenueGrid';
import useVenues from '../hooks/useVenues';
import { useFavorites } from '../context/FavoritesContext';

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favorites } = useFavorites();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    eventType: searchParams.get('eventType') || '',
    venueType: searchParams.get('venueType') || '',
    minCapacity: searchParams.get('minCapacity') || searchParams.get('guestCount') || '',
    maxCapacity: searchParams.get('maxCapacity') || '',
    maxBudget: searchParams.get('maxBudget') || '',
    sort: searchParams.get('sort') || '',
    lat: searchParams.get('lat') || '',
    lng: searchParams.get('lng') || '',
    radius: searchParams.get('radius') || '',
  });

  const [favoritesOnly, setFavoritesOnly] = useState(
    searchParams.get('favoritesOnly') === 'true'
  );

  // Sync URL params when navigated to with new query params (e.g. from Navbar or CategoryCard)
  useEffect(() => {
    setFilters({
      search: searchParams.get('search') || '',
      location: searchParams.get('location') || '',
      eventType: searchParams.get('eventType') || '',
      venueType: searchParams.get('venueType') || '',
      minCapacity: searchParams.get('minCapacity') || searchParams.get('guestCount') || '',
      maxCapacity: searchParams.get('maxCapacity') || '',
      maxBudget: searchParams.get('maxBudget') || '',
      sort: searchParams.get('sort') || '',
      lat: searchParams.get('lat') || '',
      lng: searchParams.get('lng') || '',
      radius: searchParams.get('radius') || '',
    });
    setFavoritesOnly(searchParams.get('favoritesOnly') === 'true');
  }, [searchParams]);

  const updateUrlParams = (newFilters, favOnly) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== '') {
        params.set(key, value);
      }
    });
    if (favOnly) {
      params.set('favoritesOnly', 'true');
    }
    setSearchParams(params, { replace: true });
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    updateUrlParams(newFilters, favoritesOnly);
  };

  const handleToggleFavorites = () => {
    const nextFav = !favoritesOnly;
    setFavoritesOnly(nextFav);
    updateUrlParams(filters, nextFav);
  };

  const { venues, loading, error } = useVenues(filters);

  const displayedVenues = useMemo(() => {
    if (!favoritesOnly) return venues;
    return venues.filter((v) => favorites.includes(v._id || v.id));
  }, [venues, favoritesOnly, favorites]);

  return (
    <div className="pt-24 md:pt-28 pb-20 section-padding bg-ivory min-h-screen">
      <div className="container-custom">
        <div className="mb-8 sm:mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-2">
            Discover Spaces
          </span>
          <h1 className="font-display heading-page font-bold text-dark mb-3">
            Explore Venues
          </h1>
          <p className="text-muted text-base md:text-lg max-w-2xl">
            Filter by location, event type, guest capacity, and estimated budget to find your
            ideal celebration space. Sample demo listings across Mumbai and nearby getaways.
          </p>
        </div>

        <FilterPanel
          filters={filters}
          onFilterChange={handleFilterChange}
          totalCount={displayedVenues.length}
          favoritesOnly={favoritesOnly}
          onToggleFavorites={handleToggleFavorites}
        />

        <VenueGrid venues={displayedVenues} loading={loading} error={error} />
      </div>
    </div>
  );
}
