'use client';

import { Field, FieldDescription, FieldLabel } from '@spark/registry/field';
import { useId } from 'react';

export default function FieldExample() {
  const id = useId();

  return (
    <Field className="max-w-64">
      <FieldLabel htmlFor={id}>File prefix</FieldLabel>
      <input
        id={id}
        aria-describedby={`${id}-description`}
        className="border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive h-9 min-w-0 rounded-md border bg-transparent px-2.5 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-3 md:text-sm"
        defaultValue="Material"
      />
      <FieldDescription id={`${id}-description`}>
        Applied to every exported map.
      </FieldDescription>
    </Field>
  );
}
