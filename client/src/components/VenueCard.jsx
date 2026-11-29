import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Users, Star, Heart } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { formatPrice } from '../utils/validation';

export default function VenueCard({ venue }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const venueId = venue._id || venue.id;
  const liked = isFavorite(venueId);

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (liked) {
      removeFavorite(venueId);
    } else {
      addFavorite(venueId);
    }
  };

  const mainImage =
    venue.images && venue.images.length > 0
      ? venue.images[0]
      : 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600';

  return (
    <div className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={mainImage}
          alt={venue.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {venue.featured && (
          <span className="absolute top-3 left-3 bg-gold text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md">
            Featured
          </span>
        )}

        <button
          onClick={toggleFavorite}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 shadow-md ${
            liked
              ? 'bg-red-500 text-white'
              : 'bg-white/90 text-dark hover:bg-red-500 hover:text-white'
          }`}
          aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display text-lg font-semibold text-dark leading-tight group-hover:text-primary transition-colors line-clamp-1">
            {venue.name}
          </h3>
          {venue.rating && (
            <div className="flex items-center gap-1 text-gold shrink-0">
              <Star className="w-4 h-4 fill-current" />
              <span className="text-sm font-semibold text-dark">{venue.rating}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-muted text-sm mb-3">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="line-clamp-1">{venue.location || 'Mumbai'}</span>
        </div>

        {venue.venueType && (
          <span className="inline-block self-start text-xs font-medium bg-sage text-primary px-2.5 py-1 rounded-full mb-3">
            {venue.venueType}
          </span>
        )}

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3 text-sm text-muted">
            {(venue.capacityMin != null || venue.capacityMax != null || venue.capacity) && (
              <div className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>
                  {venue.capacityMin != null && venue.capacityMax != null
                    ? `${venue.capacityMin}–${venue.capacityMax}`
                    : venue.capacity}
                </span>
              </div>
            )}
          </div>
          <div className="text-right">
            {venue.startingPrice != null && (
              <>
                <p className="text-xs text-muted">Starting from</p>
                <p className="text-primary font-bold text-lg leading-tight">
                  {formatPrice(venue.startingPrice)}
                </p>
              </>
            )}
          </div>
        </div>

        <Link
          to={`/venues/${venueId}`}
          className="btn-outline text-center mt-4 py-2.5 text-sm"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
