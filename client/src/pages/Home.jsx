import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import Hero from '../components/Hero';
import Categories from '../components/Categories';
import VenueGrid from '../components/VenueGrid';
import WebsiteStatsSection from '../components/WebsiteStatsSection';
import HowItWorks from '../components/HowItWorks';
import Testimonials from '../components/Testimonials';
import CTASection from '../components/CTASection';
import { getFeaturedVenues } from '../services/venueService';
import { FadeInSection } from '../components/MotionPrimitives';
import { animateScrollReveals } from '../utils/gsapAnimations';

export default function Home() {
  const homeRef = useRef(null);
  const [featuredVenues, setFeaturedVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!homeRef.current) return undefined;
    const ctx = animateScrollReveals(homeRef.current);
    return () => {
      if (ctx) ctx.revert();
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getFeaturedVenues()
      .then((res) => {
        if (mounted) {
          setFeaturedVenues(res?.data || []);
          // Clear any stale error on success
          setError(null);
        }
      })
      .catch((err) => {
        if (mounted) {
          // Only show user-facing error for genuine network/server failures
          const status = err.response?.status;
          if (!status || status >= 500) {
            setError(
              err.response?.data?.message ||
                'Unable to load venues at this time. Please try again later.'
            );
          } else {
            // 4xx — treat as empty, not an error
            setFeaturedVenues([]);
            setError(null);
          }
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
    <div ref={homeRef}>
      <Hero />

      <Categories />

      {/* Featured Venues Section */}
      <section className="py-16 sm:py-20 md:py-28 section-padding bg-ivory">
        <div className="container-custom">
          <FadeInSection className="gsap-reveal flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-3">
                Curated Collection (Demo Listings)
              </span>
              <h2 className="font-display heading-section font-bold text-dark">
                Exceptional Venues, Extraordinary Moments
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 text-primary font-semibold hover:text-gold transition-colors shrink-0 min-h-[44px]"
            >
              View All Venues
              <ArrowRight className="w-4 h-4" />
            </Link>
          </FadeInSection>

          <VenueGrid venues={featuredVenues} loading={loading} error={error} />
        </div>
      </section>

      <WebsiteStatsSection />

      <HowItWorks />

      {/* AI Event Planner CTA Section */}
      <section className="py-14 sm:py-16 md:py-20 section-padding bg-white">
        <div className="container-custom">
          <FadeInSection className="bg-primary-dark rounded-3xl p-6 sm:p-8 md:p-12 lg:p-14 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8 relative overflow-hidden">
            <div className="max-w-2xl relative z-10">
              <div className="inline-flex items-center gap-2 bg-gold/20 text-gold px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                VenueVista AI
              </div>
              <h2 className="font-display heading-section font-bold mb-3">
                Not sure where to start? Plan your event with AI
              </h2>
              <p className="text-white/75 text-base md:text-lg leading-relaxed">
                Describe your dream wedding, corporate summit, or celebration in plain English. Get matched with real venues, a tailored budget breakdown, and a custom checklist in seconds.
              </p>
            </div>
            <Link
              to="/ai-planner"
              className="btn-gold inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 sm:py-4 text-base font-semibold shrink-0 relative z-10 w-full sm:w-auto min-h-[48px]"
            >
              <Sparkles className="w-5 h-5" />
              Try AI Event Planner
              <ArrowRight className="w-4 h-4" />
            </Link>
          </FadeInSection>
        </div>
      </section>

      <Testimonials />

      <CTASection />
    </div>
  );
}
