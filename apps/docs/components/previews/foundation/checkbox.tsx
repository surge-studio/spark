'use client';

import { Checkbox } from '@spark/registry/checkbox';

export default function CheckboxExample() {
  return (
    <label className="flex items-center gap-2 text-sm font-medium">
      <Checkbox defaultChecked />
      Keep proportions
    </label>
  );
}
