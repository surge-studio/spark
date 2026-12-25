'use client';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@spark/registry/collapsible';

export default function CollapsibleExample() {
  return (
    <Collapsible className="w-full max-w-64 space-y-2 rounded-lg border p-3 text-sm">
      <CollapsibleTrigger className="group flex w-full items-center justify-between font-medium">
        Advanced settings
        <span className="text-muted-foreground text-xs group-aria-expanded:hidden">
          Show
        </span>
        <span className="text-muted-foreground hidden text-xs group-aria-expanded:inline">
          Hide
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted>
        <label className="flex items-center gap-2">
          <input type="checkbox" defaultChecked className="accent-primary" />{' '}
          Preserve colour profile
        </label>
      </CollapsibleContent>
    </Collapsible>
  );
}
