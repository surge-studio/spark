'use client';

import { RadioGroup, RadioGroupItem } from '@spark/registry/radio-group';

export default function RadioGroupExample() {
  return (
    <RadioGroup
      className="w-fit"
      aria-label="Output resolution"
      defaultValue="2k"
    >
      {['1K', '2K', '4K'].map((size) => (
        <label key={size} className="flex items-center gap-2.5 text-sm">
          <RadioGroupItem value={size.toLowerCase()} />
          {size} textures
        </label>
      ))}
    </RadioGroup>
  );
}
