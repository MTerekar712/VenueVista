import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter, Linkedin, Heart } from 'lucide-react';
import BrandLogo from './BrandLogo';

const quickLinks = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore Venues' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

const categoryLinks = [
  { to: '/explore?eventType=Wedding', label: 'Weddings' },
  { to: '/explore?eventType=Corporate+Event', label: 'Corporate Events' },
  { to: '/explore?eventType=Birthday+Party', label: 'Birthday Parties' },
  { to: '/explore?eventType=Engagement', label: 'Engagements' },
  { to: '/explore?eventType=Conference', label: 'Conferences' },
  { to: '/explore?eventType=Private+Celebration', label: 'Private Celebrations' },
];

export default function Footer() {
  return (
    <footer className="bg-primary-dark text-white">
      <div className="container-custom section-padding py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 text-white">
              <BrandLogo className="w-8 h-8 text-white" />
              <span className="font-display text-2xl font-bold tracking-tight">VenueVista</span>
            </Link>
            <p className="text-white/70 text-sm leading-relaxed">
              Discover and enquire about exceptional event venues across Mumbai and beyond. Your
              perfect celebration starts here.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram"
                className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-gold hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#facebook"
                onClick={(e) => e.preventDefault()}
                aria-label="Facebook"
                className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-gold hover:text-white transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#twitter"
                onClick={(e) => e.preventDefault()}
                aria-label="Twitter"
                className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-gold hover:text-white transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#linkedin"
                onClick={(e) => e.preventDefault()}
                aria-label="LinkedIn"
                className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-gold hover:text-white transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-white/70 hover:text-gold text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Venue Categories */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white mb-4">Categories</h3>
            <ul className="space-y-2.5">
              {categoryLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-white/70 hover:text-gold text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Demo Contact Info */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white mb-4">Contact (Demo)</h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>Bandra West, Mumbai, Maharashtra 400050, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gold shrink-0" />
                <a href="mailto:demo@venuevista.example" className="hover:text-gold transition-colors">
                  demo@venuevista.example
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0" />
                <span>+91 98XXX XXXXX (Demo)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>&copy; {new Date().getFullYear()} VenueVista. All rights reserved. Sample demo listings only.</p>
          <p className="flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-gold fill-current" /> for exceptional celebrations
          </p>
        </div>
      </div>
    </footer>
  );
}
