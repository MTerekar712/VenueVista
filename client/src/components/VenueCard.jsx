import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Users, Star, Heart, Navigation } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { formatPrice } from '../utils/validation';
import { getVenueCoverImage, handleVenueImageError } from '../utils/venueImages';
import GoogleRatingBadge from './GoogleRatingBadge';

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

  const mainImage = getVenueCoverImage(venue);

  const hasDistance = typeof venue.distanceKm === 'number' && Number.isFinite(venue.distanceKm);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col border border-gray-100/70"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
        <img
          src={mainImage}
          alt={venue.name}
          onError={(e) => handleVenueImageError(e, venue.venueType)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {venue.featured && (
          <span className="absolute top-3 left-3 bg-gold text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md">
            Featured
          </span>
        )}

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={toggleFavorite}
          className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shadow-md ${
            liked
              ? 'bg-red-500 text-white'
              : 'bg-white/90 text-dark hover:bg-red-500 hover:text-white'
          }`}
          aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
        </motion.button>
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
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

        <div className="flex flex-wrap items-center justify-between gap-2 text-muted text-sm mb-3">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="line-clamp-1">
              {venue.location || 'Mumbai'}
              {venue.city && venue.location && !venue.location.toLowerCase().includes(venue.city.toLowerCase())
                ? `, ${venue.city}`
                : ''}
            </span>
          </div>
          {hasDistance && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary bg-sage px-2 py-0.5 rounded-full shrink-0">
              <Navigation className="w-3 h-3" />
              {venue.distanceKm} km away
            </span>
          )}
        </div>

        {venue.venueType && (
          <span className="inline-block self-start text-xs font-medium bg-sage text-primary px-2.5 py-1 rounded-full mb-2.5">
            {venue.venueType}
          </span>
        )}

        <div className="mb-3">
          <GoogleRatingBadge
            googleRating={venue.googleRating}
            googleReviewCount={venue.googleReviewCount}
            googleMapsUri={venue.googleMapsUri}
            compact
          />
        </div>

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
          className="btn-outline text-center mt-4 py-2.5 text-sm min-h-[44px] flex items-center justify-center active:scale-[0.98]"
        >
          View Details
        </Link>
      </div>
    </motion.article>
  );
}
