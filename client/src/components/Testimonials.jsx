import React from 'react';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: 'Priya & Rahul Sharma',
    eventType: 'Wedding',
    rating: 5,
    quote:
      'VenueVista made finding our dream wedding venue effortless. Comparing capacities and amenities in one place saved us weeks of searching.',
  },
  {
    id: 2,
    name: 'Ananya Desai',
    eventType: 'Corporate Event',
    rating: 5,
    quote:
      'We discovered a waterfront convention centre for our annual leadership summit. The filters helped us shortlist the right space in minutes.',
  },
  {
    id: 3,
    name: 'Vikram Mehta',
    eventType: 'Birthday Party',
    rating: 4,
    quote:
      'Found an incredible rooftop lounge in Bandra for a milestone birthday celebration. Clean interface and straightforward enquiry flow.',
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 md:py-28 section-padding bg-ivory">
      <div className="container-custom">
        <div className="text-center mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-3">
            Client Stories (Sample Demo)
          </span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-dark mb-4">
            Memorable Celebrations
          </h2>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Sample testimonials illustrating how hosts plan weddings, galas, and private gatherings on VenueVista.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-shadow duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <Quote className="w-8 h-8 text-gold/50" />
                  <span className="text-xs font-medium bg-sage text-primary px-3 py-1 rounded-full">
                    {item.eventType}
                  </span>
                </div>
                <p className="text-dark/80 leading-relaxed mb-6 italic">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <p className="font-display font-semibold text-dark">{item.name}</p>
                  <p className="text-xs text-muted">Sample Review</p>
                </div>
                <div className="flex items-center gap-0.5 text-gold">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${idx < item.rating ? 'fill-current' : 'text-gray-200'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
