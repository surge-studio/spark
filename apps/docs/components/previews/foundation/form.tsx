'use client';

import {
  Form,
  FormControl,
  FormField,
  FormLabel,
  FormMessage,
} from '@spark/registry/form';
import { useState } from 'react';

export default function FormExample() {
  const [saved, setSaved] = useState('');

  return (
    <Form
      className="grid w-full max-w-64 gap-3"
      onFormSubmit={(values) => setSaved(String(values.project))}
    >
      <FormField name="project">
        <FormLabel>Project name</FormLabel>
        <FormControl
          className="border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive h-9 min-w-0 rounded-md border bg-transparent px-2.5 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-3 md:text-sm"
          required
          placeholder="Untitled"
          onValueChange={() => setSaved('')}
        />
        <FormMessage match="valueMissing">Enter a project name.</FormMessage>
      </FormField>
      <button
        type="submit"
        className="bg-primary text-primary-foreground h-9 rounded-md px-3 text-sm font-medium"
      >
        Save name
      </button>
      {saved && (
        <span role="status" className="text-sm break-all">
          Saved {saved}
        </span>
      )}
    </Form>
  );
}
