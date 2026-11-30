import React from 'react';
import CategoryCard from './CategoryCard';
import categories from '../data/categories';
import { FadeInSection, StaggerContainer, StaggerItem } from './MotionPrimitives';

export default function Categories() {
  return (
    <section id="categories" className="py-16 sm:py-20 md:py-28 section-padding bg-white">
      <div className="container-custom">
        <FadeInSection className="text-center mb-10 sm:mb-14">
          <h2 className="font-display heading-section font-bold text-dark mb-4">
            Find a Venue for Your Occasion
          </h2>
          <p className="text-muted text-base sm:text-lg max-w-2xl mx-auto">
            Whatever you&apos;re celebrating, we have the perfect venue waiting for you.
            Browse by event type to get started.
          </p>
        </FadeInSection>
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {categories.map((cat) => (
            <StaggerItem key={cat.id}>
              <CategoryCard category={cat} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
