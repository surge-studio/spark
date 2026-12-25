'use client';

import { Marker, MarkerContent } from '@spark/registry/marker';

export default function MarkerExample() {
  return (
    <Marker variant="separator" className="max-w-72">
      <MarkerContent>Version 2 saved</MarkerContent>
    </Marker>
  );
}
