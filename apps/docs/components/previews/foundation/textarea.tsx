'use client';

import { Textarea } from '@spark/registry/textarea';

export default function TextareaExample() {
  return (
    <Textarea
      aria-label="Material notes"
      className="max-w-72"
      placeholder="Add material notes…"
      defaultValue="Soft edges with a brushed finish."
    />
  );
}
