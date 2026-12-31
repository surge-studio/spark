'use client';

import { Button } from '@spark/registry/button';
import { ButtonGroup } from '@spark/registry/button-group';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';

export default function ButtonGroupExample() {
  const [zoom, setZoom] = useState(100);

  return (
    <ButtonGroup aria-label="Preview zoom">
      <Button
        variant="outline"
        size="icon"
        aria-label="Zoom out"
        disabled={zoom <= 25}
        onClick={() => setZoom(zoom - 25)}
      >
        <Minus />
      </Button>
      <Button
        variant="outline"
        className="w-20 tabular-nums"
        aria-label={`Zoom ${zoom}%, reset zoom`}
        onClick={() => setZoom(100)}
      >
        {zoom}%
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Zoom in"
        disabled={zoom >= 200}
        onClick={() => setZoom(zoom + 25)}
      >
        <Plus />
      </Button>
    </ButtonGroup>
  );
}
