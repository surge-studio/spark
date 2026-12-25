'use client';

import { Typography } from '@spark/registry/typography';

export default function TypographyExample() {
  return (
    <div className="max-w-64 space-y-2">
      <Typography variant="muted">Material library</Typography>
      <Typography variant="h3">Brushed steel</Typography>
      <Typography variant="p" className="text-sm">
        Fine parallel lines soften the reflection across the surface.
      </Typography>
    </div>
  );
}
