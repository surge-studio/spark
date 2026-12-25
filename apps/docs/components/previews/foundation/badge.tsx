'use client';

import { Badge } from '@spark/registry/badge';

export default function BadgeExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>Published</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="outline">4K</Badge>
    </div>
  );
}
