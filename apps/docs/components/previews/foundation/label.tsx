'use client';

import { Label } from '@spark/registry/label';
import { useId } from 'react';

export default function LabelExample() {
  const id = useId();

  return (
    <div className="grid w-full max-w-60 gap-2">
      <Label htmlFor={id}>Asset name</Label>
      <input
        id={id}
        className="border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive h-9 min-w-0 rounded-md border bg-transparent px-2.5 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-3 md:text-sm"
        defaultValue="Frosted glass"
      />
    </div>
  );
}
