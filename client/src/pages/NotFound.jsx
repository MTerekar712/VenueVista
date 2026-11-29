import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="pt-24 pb-20 section-padding bg-ivory min-h-screen flex items-center justify-center">
      <div className="container-custom max-w-xl text-center bg-white rounded-2xl p-10 sm:p-14 shadow-sm border border-gray-100">
        <p className="font-display text-7xl sm:text-8xl font-bold text-primary/20 mb-4">
          404
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-dark mb-3">
          Page Not Found
        </h1>
        <p className="text-muted mb-8 leading-relaxed">
          The page you are looking for doesn&apos;t exist or may have been moved. Let&apos;s
          help you find the right venue instead.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/"
            className="btn-primary inline-flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Home className="w-4 h-4" />
            Go Back Home
          </Link>
          <Link
            to="/explore"
            className="btn-outline inline-flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Search className="w-4 h-4" />
            Explore Venues
          </Link>
        </div>
      </div>
    </div>
  );
}
