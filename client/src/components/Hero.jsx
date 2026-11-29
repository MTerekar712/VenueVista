import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Users } from 'lucide-react';

const locations = [
  'All Locations', 'Bandra West', 'Andheri West', 'Andheri East', 'Thane West',
  'Navi Mumbai', 'Powai', 'Lonavala', 'Alibaug', 'Karjat', 'Juhu', 'Panvel',
  'Goregaon', 'Mulund',
];

const eventTypes = [
  'All Events', 'Wedding', 'Engagement', 'Corporate Event', 'Birthday Party',
  'Private Celebration', 'Conference',
];

export default function Hero() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState({
    location: '',
    eventType: '',
    eventDate: '',
    guestCount: '',
  });

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleChange = (e) => {
    setSearch({ ...search, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.location && search.location !== 'All Locations') {
      params.set('location', search.location);
    }
    if (search.eventType && search.eventType !== 'All Events') {
      params.set('eventType', search.eventType);
    }
    if (search.eventDate) params.set('eventDate', search.eventDate);
    if (search.guestCount) params.set('guestCount', search.guestCount);
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1600)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
      </div>

      <div className="relative z-10 w-full section-padding py-32 md:py-40">
        <div className="container-custom text-center">
          <div
            className={`transition-all duration-1000 ease-out ${
              visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-bold leading-tight mb-6">
              Find the Perfect Venue
              <br />
              <span className="text-gold">for Every Occasion</span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-12 font-light leading-relaxed">
              Discover exceptional spaces to celebrate your moments, create memories, and
              bring your vision to life.
            </p>
          </div>

          <div
            className={`transition-all duration-1000 delay-300 ease-out ${
              visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
            }`}
          >
            <form
              onSubmit={handleSearch}
              className="bg-white rounded-2xl shadow-2xl p-4 md:p-6 max-w-4xl mx-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative">
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5 text-left">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <select
                      name="location"
                      value={search.location}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm bg-ivory focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
                    >
                      <option value="">All Locations</option>
                      {locations.slice(1).map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5 text-left">
                    Event Type
                  </label>
                  <select
                    name="eventType"
                    value={search.eventType}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm bg-ivory focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none cursor-pointer"
                  >
                    <option value="">All Events</option>
                    {eventTypes.slice(1).map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5 text-left">
                    Event Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                    <input
                      type="date"
                      name="eventDate"
                      value={search.eventDate}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm bg-ivory focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5 text-left">
                    Guest Count
                  </label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input
                      type="number"
                      name="guestCount"
                      value={search.guestCount}
                      onChange={handleChange}
                      placeholder="Number of guests"
                      min="1"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm bg-ivory focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-center">
                <button
                  type="submit"
                  className="btn-primary flex items-center gap-2 px-8 py-3 text-base"
                >
                  <Search className="w-5 h-5" />
                  Search Venues
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <div className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center pt-2">
          <div className="w-1.5 h-3 bg-white/60 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  );
}
