'use client';

import { DirectionProvider } from '@spark/registry/direction';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';

export default function DirectionExample() {
  const [rtl, setRtl] = useState(false);
  const direction = rtl ? 'rtl' : 'ltr';

  return (
    <DirectionProvider direction={direction}>
      <button
        dir={direction}
        type="button"
        aria-pressed={rtl}
        onClick={() => setRtl(!rtl)}
        className="flex h-9 items-center gap-3 rounded-md border px-3 text-sm font-medium"
      >
        {rtl ? 'Right to left' : 'Left to right'}{' '}
        <ArrowRight className="size-4 rtl:rotate-180" />
      </button>
    </DirectionProvider>
  );
}
