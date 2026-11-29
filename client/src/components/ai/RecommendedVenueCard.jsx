import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Users, Wallet, ArrowRight, Award, CheckCircle, XCircle } from 'lucide-react';
import { formatPrice } from '../../utils/validation';

function MatchScorePill({ score }) {
  const color = score >= 70 ? 'bg-green-100 text-green-700' : score >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600';
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${color}`}>
      {score}% Match
    </span>
  );
}

function Badge({ badge }) {
  if (!badge) return null;
  const colors = {
    'Best Budget Match': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Best Capacity Match': 'bg-blue-50 text-blue-700 border-blue-200',
    'Best Amenities Match': 'bg-purple-50 text-purple-700 border-purple-200',
    'Top Rated': 'bg-gold/10 text-gold border-gold/30',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${colors[badge] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
      <Award className="w-3 h-3" />
      {badge}
    </span>
  );
}

export default function RecommendedVenueCard({ matchedVenue }) {
  const { venue, score, badge, matchingCriteria, missingPreferences, explanation } = matchedVenue;

  const imageUrl = venue.images?.[0] || `https://images.unsplash.com/photo-1519167758481-83f29c0f6ae2?w=600&auto=format&fit=crop`;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 group flex flex-col">
      {/* Image */}
      <div className="relative h-52 overflow-hidden flex-shrink-0">
        <img
          src={imageUrl}
          alt={venue.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1519167758481-83f29c0f6ae2?w=600&auto=format&fit=crop'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute top-3 left-3 flex gap-2">
          <MatchScorePill score={score} />
        </div>
        {badge && (
          <div className="absolute top-3 right-3">
            <Badge badge={badge} />
          </div>
        )}
        {venue.rating && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
            <Star className="w-3 h-3 fill-gold text-gold" />
            {venue.rating.toFixed(1)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="font-display text-lg font-bold text-dark mb-1 line-clamp-1">{venue.name}</h3>

        <div className="flex items-center gap-1 text-muted text-sm mb-3">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="line-clamp-1">{venue.location || venue.city}</span>
        </div>

        {/* AI Explanation */}
        {explanation && (
          <p className="text-sm text-dark/70 mb-3 italic line-clamp-2">"{explanation}"</p>
        )}

        {/* Quick stats */}
        <div className="flex gap-4 text-xs text-muted mb-3">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {venue.capacityMin}–{venue.capacityMax} guests
          </span>
          <span className="flex items-center gap-1">
            <Wallet className="w-3.5 h-3.5" />
            From {formatPrice(venue.startingPrice)}
          </span>
        </div>

        {/* Matching criteria */}
        {matchingCriteria && matchingCriteria.length > 0 && (
          <div className="space-y-1 mb-3">
            {matchingCriteria.slice(0, 2).map((c, i) => (
              <div key={i} className="flex items-start gap-1.5 text-xs text-green-700">
                <CheckCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>{c}</span>
              </div>
            ))}
          </div>
        )}

        {/* Missing preferences */}
        {missingPreferences && missingPreferences.length > 0 && (
          <div className="space-y-1 mb-3">
            {missingPreferences.slice(0, 1).map((m, i) => (
              <div key={i} className="flex items-start gap-1.5 text-xs text-orange-600">
                <XCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>{m}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-auto pt-3">
          <Link
            to={`/venues/${venue._id}`}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary-dark transition-colors"
          >
            View Venue Details
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
