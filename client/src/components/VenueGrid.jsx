import React from 'react';
import { motion } from 'framer-motion';
import VenueCard from './VenueCard';
import { VenueGridSkeleton } from './LoadingSkeleton';
import { Search } from 'lucide-react';

export default function VenueGrid({ venues, loading, error }) {
  if (loading) {
    return <VenueGridSkeleton />;
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-red-500 text-2xl">!</span>
        </div>
        <h3 className="font-display text-xl font-semibold text-dark mb-2">
          Something went wrong
        </h3>
        <p className="text-muted">{error}</p>
      </div>
    );
  }

  if (!venues || venues.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-sage rounded-full flex items-center justify-center mx-auto mb-5">
          <Search className="w-8 h-8 text-primary" />
        </div>
        <h3 className="font-display text-2xl font-semibold text-dark mb-2">
          No venues found
        </h3>
        <p className="text-muted max-w-md mx-auto">
          We couldn&apos;t find any venues matching your criteria. Try adjusting your
          filters or search terms.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
    >
      {venues.map((venue) => (
        <VenueCard key={venue._id || venue.id} venue={venue} />
      ))}
    </motion.div>
  );
}
