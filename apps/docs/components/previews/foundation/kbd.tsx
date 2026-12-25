'use client';

import { Kbd, KbdGroup } from '@spark/registry/kbd';

export default function KbdExample() {
  return (
    <div className="flex items-center gap-6 text-sm">
      Duplicate layer
      <KbdGroup aria-label="Command D">
        <Kbd>⌘</Kbd>
        <Kbd>D</Kbd>
      </KbdGroup>
    </div>
  );
}
