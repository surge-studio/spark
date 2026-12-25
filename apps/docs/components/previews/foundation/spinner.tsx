'use client';

import { Spinner } from '@spark/registry/spinner';

export default function SpinnerExample() {
  return (
    <div role="status" className="flex items-center gap-2 text-sm">
      <Spinner aria-hidden />
      Exporting maps
    </div>
  );
}
