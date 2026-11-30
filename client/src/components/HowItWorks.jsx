import React from 'react';
import { Search, SlidersHorizontal, Send } from 'lucide-react';
import { FadeInSection, StaggerContainer, StaggerItem } from './MotionPrimitives';

const steps = [
  {
    number: '01',
    title: 'Discover',
    description:
      'Explore beautiful venues across Mumbai and nearby getaways that match your event style, location, and guest count.',
    icon: Search,
  },
  {
    number: '02',
    title: 'Compare',
    description:
      'Review curated photos, amenities, guest capacity, and sample pricing estimates to find the ideal match.',
    icon: SlidersHorizontal,
  },
  {
    number: '03',
    title: 'Enquire',
    description:
      'Send your event details through our quick enquiry form and connect directly with the venue team.',
    icon: Send,
  },
];

export default function HowItWorks() {
  return (
    <section className="py-16 sm:py-20 md:py-28 section-padding bg-white">
      <div className="container-custom">
        <FadeInSection className="text-center mb-12 sm:mb-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-3">
            Simple Process
          </span>
          <h2 className="font-display heading-section font-bold text-dark mb-4">
            Plan Your Event in Three Simple Steps
          </h2>
          <p className="text-muted text-base sm:text-lg max-w-2xl mx-auto">
            From initial inspiration to sending your booking enquiry, we make venue discovery effortless.
          </p>
        </FadeInSection>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 relative">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <StaggerItem
                key={step.number}
                className="relative bg-ivory rounded-2xl p-6 sm:p-8 border border-gray-100 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-xl bg-primary text-white flex items-center justify-center group-hover:bg-gold transition-colors duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="font-display text-4xl font-bold text-primary/15 group-hover:text-gold/30 transition-colors">
                    {step.number}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-dark mb-3">
                  {step.title}
                </h3>
                <p className="text-muted leading-relaxed text-sm md:text-base">
                  {step.description}
                </p>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
