import React, { useEffect, useState, useRef } from 'react';
import { Eye, Users, UserCheck, Building2, CalendarCheck } from 'lucide-react';
import { getPublicStats } from '../services/analyticsService';
import { animateCounterOnScroll } from '../utils/gsapAnimations';

const STAT_ITEMS = [
  { key: 'totalVisits', label: 'Website Visits', icon: Eye },
  { key: 'uniqueVisitors', label: 'Unique Visitors', icon: Users },
  { key: 'registeredUsers', label: 'Registered Users', icon: UserCheck },
  { key: 'totalVenues', label: 'Curated Venues', icon: Building2 },
  // { key: 'totalEnquiries', label: 'Enquiries Submitted', icon: CalendarCheck },
];

function StatCounter({ value }) {
  const elRef = useRef(null);

  useEffect(() => {
    if (!elRef.current) return undefined;
    const ctx = animateCounterOnScroll(elRef.current, value);
    return () => {
      if (ctx) ctx.revert();
    };
  }, [value]);

  return (
    <span ref={elRef} className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
      {Number(value || 0).toLocaleString('en-IN')}
    </span>
  );
}

export default function WebsiteStatsSection() {
  const [stats, setStats] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getPublicStats()
      .then((res) => {
        if (active && res?.success && res.data) {
          setStats(res.data);
        }
      })
      .catch(() => {
        // Leave stats null on error; never invent numbers
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loaded || !stats) return null;

  return (
    <section className="py-16 md:py-20 section-padding bg-primary-dark text-white border-y border-white/10">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-10 gsap-reveal">
          <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-2">
            Live Platform Activity
          </span>
          <h2 className="heading-section font-bold text-white mb-3">
            VenueVista in Numbers
          </h2>
          <p className="text-white/75 text-sm sm:text-base">
            Real-time usage metrics recorded directly from our community and venue database.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 gsap-stagger-grid">
          {STAT_ITEMS.map((item) => {
            const Icon = item.icon;
            const val = Number(stats[item.key] ?? 0);
            return (
              <div
                key={item.key}
                className="gsap-stagger-card bg-white/5 border border-white/10 rounded-2xl p-5 text-center flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-gold/20 text-gold flex items-center justify-center mb-1">
                  <Icon className="w-5 h-5" />
                </div>
                <StatCounter value={val} />
                <span className="text-xs sm:text-sm text-white/75 font-medium">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
