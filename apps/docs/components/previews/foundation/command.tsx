'use client';

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@spark/registry/command';
import { useState } from 'react';

const actions = ['Duplicate layer', 'Group selection', 'Flatten image'];

export default function CommandExample() {
  const [last, setLast] = useState('');

  return (
    <Command className="h-auto w-full max-w-sm border">
      <CommandInput placeholder="Find an action…" aria-label="Find an action" />
      <CommandList>
        <CommandEmpty>No actions found</CommandEmpty>
        <CommandGroup heading="Layers">
          {actions.map((action) => (
            <CommandItem key={action} value={action} onSelect={setLast}>
              {action}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
      {last && (
        <p role="status" className="border-t px-3 py-2 text-xs">
          Selected {last}
        </p>
      )}
    </Command>
  );
}
