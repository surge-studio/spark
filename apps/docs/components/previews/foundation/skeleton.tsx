'use client';

import { Skeleton } from '@spark/registry/skeleton';

export default function SkeletonExample() {
  return (
    <div role="status" className="flex w-full max-w-60 items-center gap-3">
      <span className="sr-only">Loading materials</span>
      <Skeleton className="size-12 rounded-lg" />
      <div className="flex-1 space-y-2.5">
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
    </div>
  );
}
