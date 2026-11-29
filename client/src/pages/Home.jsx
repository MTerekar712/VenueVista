import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Hero from '../components/Hero';
import Categories from '../components/Categories';
import VenueGrid from '../components/VenueGrid';
import HowItWorks from '../components/HowItWorks';
import Testimonials from '../components/Testimonials';
import CTASection from '../components/CTASection';
import { getFeaturedVenues } from '../services/venueService';

export default function Home() {
  const [featuredVenues, setFeaturedVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getFeaturedVenues()
      .then((res) => {
        if (mounted) {
          setFeaturedVenues(res?.data || []);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load featured venues. Please ensure the backend server is running.'
          );
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <Hero />

      <Categories />

      {/* Featured Venues Section */}
      <section className="py-20 md:py-28 section-padding bg-ivory">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-3">
                Curated Collection (Demo Listings)
              </span>
              <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-dark">
                Exceptional Venues, Extraordinary Moments
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 text-primary font-semibold hover:text-gold transition-colors shrink-0"
            >
              View All Venues
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <VenueGrid venues={featuredVenues} loading={loading} error={error} />
        </div>
      </section>

      <HowItWorks />

      <Testimonials />

      <CTASection />
    </div>
  );
}
