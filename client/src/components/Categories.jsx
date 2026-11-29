import React from 'react';
import CategoryCard from './CategoryCard';
import categories from '../data/categories';

export default function Categories() {
  return (
    <section id="categories" className="py-20 md:py-28 section-padding bg-white">
      <div className="container-custom">
        <div className="text-center mb-14">
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-dark mb-4">
            Find a Venue for Your Occasion
          </h2>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Whatever you&apos;re celebrating, we have the perfect venue waiting for you.
            Browse by event type to get started.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </div>
    </section>
  );
}
