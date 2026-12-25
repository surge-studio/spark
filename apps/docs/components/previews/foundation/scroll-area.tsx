'use client';

import { ScrollArea } from '@spark/registry/scroll-area';

const layers = [
  'Highlights',
  'Glass',
  'Reflection',
  'Grain',
  'Shadows',
  'Ground',
  'Backdrop',
];

export default function ScrollAreaExample() {
  return (
    <ScrollArea
      className="h-40 w-full max-w-60 rounded-md border"
      aria-label="Layers"
    >
      <ul className="divide-y px-3 text-sm">
        {layers.map((layer, index) => (
          <li key={layer} className="flex items-center gap-3 py-2.5">
            <span className="text-muted-foreground font-mono text-xs">
              0{index + 1}
            </span>
            {layer}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
