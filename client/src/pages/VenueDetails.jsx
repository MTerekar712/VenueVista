import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Star,
  Users,
  IndianRupee,
  Heart,
  Check,
  Building2,
  Calendar,
  Car,
  Utensils,
  Sparkles,
  Wind,
  Music,
  Wifi,
  Sun,
  ChevronRight,
  Info,
} from 'lucide-react';
import ImageGallery from '../components/ImageGallery';
import EnquiryForm from '../components/EnquiryForm';
import VenueCard from '../components/VenueCard';
import { VenueDetailSkeleton } from '../components/LoadingSkeleton';
import { getVenueById, getVenues, getVenueGoogleRating } from '../services/venueService';
import { trackPageView } from '../services/analyticsService';
import GoogleRatingBadge from '../components/GoogleRatingBadge';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/validation';
import { toast } from 'sonner';

function getAmenityIcon(amenity) {
  const lower = amenity.toLowerCase();
  if (lower.includes('parking') || lower.includes('valet')) return Car;
  if (lower.includes('catering') || lower.includes('restaurant') || lower.includes('bar'))
    return Utensils;
  if (lower.includes('decor') || lower.includes('bridal')) return Sparkles;
  if (lower.includes('ac')) return Wind;
  if (lower.includes('dj') || lower.includes('music')) return Music;
  if (lower.includes('wi-fi') || lower.includes('wifi')) return Wifi;
  if (lower.includes('outdoor') || lower.includes('garden') || lower.includes('beach'))
    return Sun;
  return Check;
}

export default function VenueDetails() {
  const { id } = useParams();
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { user, isAuthenticated, toggleSavedVenue } = useAuth();
  const [savingToProfile, setSavingToProfile] = useState(false);

  const [venue, setVenue] = useState(null);
  const [googleRatingInfo, setGoogleRatingInfo] = useState(null);
  const [relatedVenues, setRelatedVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    setGoogleRatingInfo(null);

    getVenueById(id)
      .then((res) => {
        if (!mounted) return;
        const venueData = res?.data;
        setVenue(venueData);

        if (venueData?._id) {
          trackPageView({
            path: `/venues/${venueData._id}`,
            venueId: venueData._id,
            venueName: venueData.name,
          });

          getVenueGoogleRating(venueData._id)
            .then((ratingRes) => {
              if (mounted && ratingRes?.success && ratingRes.data) {
                setGoogleRatingInfo(ratingRes.data);
              }
            })
            .catch(() => {});
        }

        if (venueData?.venueType) {
          getVenues({ venueType: venueData.venueType })
            .then((relRes) => {
              if (!mounted) return;
              const filtered = (relRes?.data || [])
                .filter((v) => v._id !== venueData._id)
                .slice(0, 3);
              setRelatedVenues(filtered);
            })
            .catch(() => {});
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.response?.data?.message || 'Venue not found');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="pt-24 bg-ivory min-h-screen">
        <VenueDetailSkeleton />
      </div>
    );
  }

  if (error || !venue) {
    return (
      <div className="pt-32 pb-20 section-padding bg-ivory min-h-screen text-center">
        <div className="container-custom max-w-lg mx-auto bg-white p-10 rounded-2xl shadow-sm">
          <h1 className="font-display text-3xl font-bold text-dark mb-3">Venue Not Found</h1>
          <p className="text-muted mb-6">
            {error || "We couldn't find the venue you're looking for."}
          </p>
          <Link to="/explore" className="btn-primary inline-block">
            Browse All Venues
          </Link>
        </div>
      </div>
    );
  }

  const venueId = venue._id || venue.id;
  const liked = isFavorite(venueId);
  const savedInProfile = isAuthenticated && user?.savedVenues?.some(
    (sv) => (typeof sv === 'object' ? sv._id?.toString() : sv?.toString()) === venueId?.toString()
  );

  const handleToggleFavorite = () => {
    if (liked) removeFavorite(venueId);
    else addFavorite(venueId);
  };

  const handleToggleSaveToProfile = async () => {
    if (!isAuthenticated) {
      toast.info('Sign in to save venues to your profile.');
      return;
    }
    setSavingToProfile(true);
    try {
      const res = await toggleSavedVenue(venueId);
      toast.success(res?.saved ? 'Venue saved to your profile!' : 'Venue removed from your profile.');
    } catch {
      toast.error('Could not update saved venues. Please try again.');
    } finally {
      setSavingToProfile(false);
    }
  };

  const scrollToEnquiry = () => {
    const el = document.getElementById('enquiry-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="pt-24 md:pt-28 pb-20 section-padding bg-ivory min-h-screen">
      <div className="container-custom space-y-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted">
          <Link to="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/explore" className="hover:text-primary transition-colors">
            Explore
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-dark font-medium truncate">{venue.name}</span>
        </nav>

        {/* Gallery */}
        <ImageGallery images={venue.images} venueName={venue.name} venueType={venue.venueType} />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
          {/* Left Column: Details */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {venue.venueType && (
                      <span className="text-xs font-semibold bg-sage text-primary px-3 py-1 rounded-full">
                        {venue.venueType}
                      </span>
                    )}
                    {venue.featured && (
                      <span className="text-xs font-semibold bg-gold text-white px-3 py-1 rounded-full">
                        Featured
                      </span>
                    )}
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-dark mb-2">
                    {venue.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-primary" />
                      {venue.location}, {venue.city || 'Mumbai'}
                    </span>
                    {venue.rating && (
                      <span className="flex items-center gap-1 text-dark font-semibold">
                        <Star className="w-4 h-4 text-gold fill-current" />
                        {venue.rating} / 5.0
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5">
                    <GoogleRatingBadge
                      googleRating={googleRatingInfo?.googleRating ?? venue.googleRating}
                      googleReviewCount={googleRatingInfo?.googleReviewCount ?? venue.googleReviewCount}
                      googleMapsUri={googleRatingInfo?.googleMapsUri ?? venue.googleMapsUri}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border text-sm font-medium transition-all ${
                      liked
                        ? 'bg-red-50 border-red-200 text-red-600'
                        : 'bg-white border-gray-200 text-dark hover:border-red-300 hover:text-red-500'
                    }`}
                    title="Save to local favourites"
                  >
                    <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                    {liked ? 'Liked' : 'Like'}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSaveToProfile}
                    disabled={savingToProfile}
                    className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border text-sm font-medium transition-all disabled:opacity-60 ${
                      savedInProfile
                        ? 'bg-primary/10 border-primary/30 text-primary'
                        : 'bg-white border-gray-200 text-dark hover:border-primary hover:text-primary'
                    }`}
                    title={isAuthenticated ? 'Save to your profile' : 'Sign in to save to profile'}
                  >
                    <Heart className={`w-4 h-4 ${savedInProfile ? 'fill-current text-primary' : ''}`} />
                    {savingToProfile ? 'Saving…' : savedInProfile ? 'Saved to Profile' : 'Save to Profile'}
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-6 mt-6">
                <h2 className="font-display text-xl font-semibold text-dark mb-3">
                  About This Venue
                </h2>
                <p className="text-dark/80 leading-relaxed">{venue.description}</p>
              </div>
            </div>

            {/* Event Types Supported */}
            {venue.eventTypes && venue.eventTypes.length > 0 && (
              <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
                <h2 className="font-display text-xl font-semibold text-dark mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Ideal For
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {venue.eventTypes.map((event) => (
                    <span
                      key={event}
                      className="px-4 py-2 rounded-lg bg-ivory border border-gray-200 text-sm font-medium text-dark"
                    >
                      {event}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Amenities */}
            {venue.amenities && venue.amenities.length > 0 && (
              <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
                <h2 className="font-display text-xl font-semibold text-dark mb-5">
                  Amenities & Facilities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                  {venue.amenities.map((amenity) => {
                    const Icon = getAmenityIcon(amenity);
                    return (
                      <div
                        key={amenity}
                        className="flex items-center gap-3 p-3 rounded-xl bg-ivory/70 border border-gray-100 min-w-0"
                      >
                        <div className="w-9 h-9 rounded-lg bg-sage text-primary flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-medium text-dark truncate">{amenity}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Pricing & Quick Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 lg:sticky lg:top-28 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Sample Starting Estimate
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-3xl font-bold text-primary">
                    {formatPrice(venue.startingPrice)}
                  </span>
                  <span className="text-sm text-muted">/ event</span>
                </div>
              </div>

              <div className="space-y-4 py-4 border-y border-gray-100">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted">
                    <Users className="w-4 h-4 text-primary" />
                    Guest Capacity
                  </span>
                  <span className="font-semibold text-dark">
                    {venue.capacityMin} &ndash; {venue.capacityMax} Guests
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted">
                    <Building2 className="w-4 h-4 text-primary" />
                    Venue Category
                  </span>
                  <span className="font-semibold text-dark">{venue.venueType}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted">
                    <IndianRupee className="w-4 h-4 text-primary" />
                    Pricing Basis
                  </span>
                  <span className="font-semibold text-dark">Custom Quote</span>
                </div>
              </div>

              <div className="bg-sage/50 rounded-xl p-4 flex items-start gap-2.5 text-xs text-primary-dark leading-relaxed">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Listed prices are sample demo estimates and do not guarantee final rates or
                  confirmed availability. Submit an enquiry for tailored details.
                </span>
              </div>

              <button
                type="button"
                onClick={scrollToEnquiry}
                className="btn-primary w-full py-3.5 text-center font-semibold"
              >
                Enquire About This Venue
              </button>
            </div>
          </div>
        </div>

        {/* Enquiry Form Section */}
        <section id="enquiry-section" className="pt-6 scroll-mt-24">
          <div className="mb-8">
            <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-2">
              Connect With Us
            </span>
            <h2 className="font-display text-3xl font-bold text-dark mb-2">
              Enquire About {venue.name}
            </h2>
            <p className="text-muted">
              Share your event date, guest count, and requirements to receive a response.
            </p>
          </div>
          <EnquiryForm preselectedVenueId={venueId} preselectedVenueName={venue.name} />
        </section>

        {/* Related Venues */}
        {relatedVenues.length > 0 && (
          <section className="pt-8 border-t border-gray-200">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-dark mb-6">
              Similar Venues You Might Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedVenues.map((rel) => (
                <VenueCard key={rel._id} venue={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
