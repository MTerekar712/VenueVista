import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function CategoryCard({ category }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/explore?eventType=${encodeURIComponent(category.slug)}`);
  };

  return (
    <button
      onClick={handleClick}
      className="group relative rounded-xl overflow-hidden aspect-[4/3] w-full text-left focus:outline-none focus:ring-4 focus:ring-primary/30"
    >
      <img
        src={category.image}
        alt={category.title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent transition-all duration-300 group-hover:from-black/80" />
      <div className="absolute inset-0 flex flex-col justify-end p-5 md:p-6">
        <h3 className="font-display text-xl md:text-2xl font-semibold text-white mb-1 transition-transform duration-300 group-hover:-translate-y-1">
          {category.title}
        </h3>
        <p className="text-white/0 text-sm leading-relaxed transition-all duration-300 group-hover:text-white/80 max-h-0 group-hover:max-h-20 overflow-hidden">
          {category.description}
        </p>
      </div>
    </button>
  );
}
