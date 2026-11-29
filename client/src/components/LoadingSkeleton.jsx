import React from 'react';

function SkeletonBox({ className = '' }) {
  return <div className={`bg-gray-200 animate-pulse rounded ${className}`} />;
}

export function VenueCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <SkeletonBox className="aspect-[16/10] rounded-none" />
      <div className="p-5 space-y-3">
        <SkeletonBox className="h-5 w-3/4" />
        <SkeletonBox className="h-4 w-1/2" />
        <SkeletonBox className="h-6 w-20 rounded-full" />
        <div className="flex justify-between pt-3 border-t border-gray-100">
          <SkeletonBox className="h-4 w-16" />
          <div className="text-right space-y-1">
            <SkeletonBox className="h-3 w-16 ml-auto" />
            <SkeletonBox className="h-6 w-24 ml-auto" />
          </div>
        </div>
        <SkeletonBox className="h-10 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function VenueGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <VenueCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function VenueDetailSkeleton() {
  return (
    <div className="container-custom section-padding py-8 space-y-8 animate-pulse">
      <SkeletonBox className="h-4 w-48" />
      <SkeletonBox className="aspect-[16/9] w-full rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <SkeletonBox className="h-10 w-3/4" />
          <SkeletonBox className="h-5 w-1/3" />
          <SkeletonBox className="h-4 w-full" />
          <SkeletonBox className="h-4 w-full" />
          <SkeletonBox className="h-4 w-2/3" />
        </div>
        <div className="space-y-4">
          <SkeletonBox className="h-24 w-full rounded-xl" />
          <SkeletonBox className="h-24 w-full rounded-xl" />
          <SkeletonBox className="h-24 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default SkeletonBox;
