import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="relative py-24 md:py-32 section-padding overflow-hidden bg-primary">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1600)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/95 via-primary/90 to-primary-dark/95" />

      <div className="container-custom relative z-10 text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-4">
          Begin Your Journey
        </span>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
          Your Perfect Event Starts Here.
        </h2>
        <p className="text-white/80 text-lg md:text-xl mb-10 font-light leading-relaxed">
          Explore beautiful spaces and find the venue that brings your vision to life.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/explore"
            className="btn-gold inline-flex items-center gap-2 px-8 py-3.5 text-base w-full sm:w-auto justify-center"
          >
            Explore Venues
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/contact"
            className="border-2 border-white/80 text-white px-8 py-3.5 rounded-lg font-medium transition-all duration-300 hover:bg-white hover:text-primary w-full sm:w-auto text-center"
          >
            Enquire Now
          </Link>
        </div>
      </div>
    </section>
  );
}
