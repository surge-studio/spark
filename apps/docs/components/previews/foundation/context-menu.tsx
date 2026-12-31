'use client';

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuTrigger,
} from '@spark/registry/context-menu';
import { useState } from 'react';

export default function ContextMenuExample() {
  const [locked, setLocked] = useState(false);

  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="grid h-28 w-full max-w-60 place-content-center gap-1 rounded-lg border border-dashed text-center text-sm"
      >
        <span className="font-medium">
          {locked ? 'Layer locked' : 'Layer unlocked'}
        </span>
        <span className="text-muted-foreground text-xs">
          Right-click or long press
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuCheckboxItem checked={locked} onCheckedChange={setLocked}>
          Lock layer
        </ContextMenuCheckboxItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
