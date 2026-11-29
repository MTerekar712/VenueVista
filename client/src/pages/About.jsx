import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Compass, HeartHandshake, ArrowRight } from 'lucide-react';
import CTASection from '../components/CTASection';

const values = [
  {
    icon: Compass,
    title: 'Curated Discovery',
    description:
      'Every venue is categorized by ambiance, capacity, and event suitability so you spend less time searching and more time celebrating.',
  },
  {
    icon: Sparkles,
    title: 'Editorial Aesthetics',
    description:
      'Inspired by luxury hospitality and modern architecture, VenueVista showcases spaces with clarity and elegance.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent Estimates',
    description:
      'Compare sample starting prices, guest capacities, and included amenities side-by-side before sending an enquiry.',
  },
  {
    icon: HeartHandshake,
    title: 'Direct Enquiries',
    description:
      'Submit your event requirements in seconds with built-in validation and persistent database storage.',
  },
];

export default function About() {
  return (
    <div className="pt-20">
      {/* Hero Banner */}
      <section className="bg-primary text-white py-20 md:py-28 section-padding">
        <div className="container-custom max-w-4xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-4">
            Our Story
          </span>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold mb-6">
            About VenueVista
          </h1>
          <p className="text-white/80 text-lg md:text-xl font-light leading-relaxed">
            VenueVista is an event venue discovery and enquiry platform built to connect hosts
            with extraordinary spaces for weddings, corporate summits, and private celebrations.
          </p>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="py-20 md:py-28 section-padding bg-ivory">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-dark mb-4">
              Designed for Effortless Event Planning
            </h2>
            <p className="text-muted text-lg leading-relaxed">
              Finding the right venue sets the tone for every gathering. VenueVista brings
              together banquet halls, resorts, rooftop lounges, and outdoor lawns in one refined
              interface.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex items-start gap-5"
                >
                  <div className="w-12 h-12 rounded-xl bg-sage text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-dark mb-2">
                      {item.title}
                    </h3>
                    <p className="text-muted text-sm md:text-base leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Demo Notice */}
          <div className="mt-14 bg-white rounded-2xl p-8 border border-gold/30 text-center max-w-3xl mx-auto">
            <h3 className="font-display text-xl font-semibold text-dark mb-2">
              Project &amp; Demo Information
            </h3>
            <p className="text-muted text-sm md:text-base leading-relaxed mb-6">
              VenueVista is a full-stack web application built with React, Vite, Tailwind CSS,
              Node.js, Express, and MongoDB. All venue listings, pricing estimates, and contact
              details shown on this platform are fictional demo data created for demonstration
              purposes.
            </p>
            <Link
              to="/explore"
              className="btn-primary inline-flex items-center gap-2 text-sm"
            >
              Explore Demo Venues
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <CTASection />
    </div>
  );
}
