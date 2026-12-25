'use client';

import { Separator } from '@spark/registry/separator';

export default function SeparatorExample() {
  return (
    <div className="grid w-full max-w-60 gap-3 text-sm">
      <p className="font-medium">Render settings</p>
      <Separator />
      <div className="text-muted-foreground flex h-4 items-center gap-3 text-xs">
        1920 × 1080
        <Separator orientation="vertical" />
        24 fps
      </div>
    </div>
  );
}
