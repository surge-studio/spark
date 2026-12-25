'use client';

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@spark/registry/hover-card';

export default function HoverCardExample() {
  return (
    <HoverCard>
      <HoverCardTrigger
        href="/editor"
        className="text-sm font-medium underline decoration-dotted underline-offset-4"
      >
        Material editor
      </HoverCardTrigger>
      <HoverCardContent className="w-60">
        <p className="font-medium">Material editor</p>
        <p className="text-muted-foreground mt-1 text-sm">
          Preview finishes, adjust lighting and compare changes.
        </p>
      </HoverCardContent>
    </HoverCard>
  );
}
