'use client';

import {
  ViewportToolbar,
  ViewportToolbarGroup,
} from '@spark/registry/viewport-toolbar';
import { Grid2X2, RotateCcw, RotateCw } from 'lucide-react';
import { useRef, useState } from 'react';

export default function CanvasTools() {
  const stage = useRef<HTMLDivElement>(null);
  const [angle, rotate] = useState(0);
  const [grid, showGrid] = useState(true);

  const button =
    'hover:bg-accent aria-pressed:bg-muted grid size-8 place-items-center rounded-md';

  return (
    <div
      ref={stage}
      className="bg-background relative grid h-72 w-full place-items-center overflow-hidden rounded-lg border pb-12"
      style={
        grid
          ? {
              backgroundImage:
                'radial-gradient(var(--border) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }
          : undefined
      }
    >
      <div
        role="img"
        aria-label={`Artwork rotated ${angle} degrees`}
        className="relative aspect-[4/3] h-[56%] overflow-hidden bg-[#e4d9bc] shadow-md"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        <div className="absolute start-[55%] top-[12%] aspect-square w-[25%] rounded-full bg-[#dc572f]" />
        <div className="absolute top-[48%] h-full w-[160%] -rotate-12 bg-[#30483c]" />
        <div className="absolute top-[64%] h-full w-[160%] rotate-12 bg-[#172421]" />
      </div>
      <ViewportToolbar
        fullscreenTarget={stage}
        secondary={
          <ViewportToolbarGroup>
            <button
              type="button"
              aria-label="Show grid"
              aria-pressed={grid}
              className={button}
              onClick={() => showGrid(!grid)}
            >
              <Grid2X2 size={16} />
            </button>
          </ViewportToolbarGroup>
        }
      >
        <ViewportToolbarGroup label="Rotate artwork">
          <button
            type="button"
            aria-label="Rotate left"
            className={button}
            onClick={() => rotate(angle - 15)}
          >
            <RotateCcw size={16} />
          </button>
          <button
            type="button"
            aria-label="Reset angle"
            className="h-8 w-14 text-sm tabular-nums"
            onClick={() => rotate(0)}
          >
            {angle % 360}°
          </button>
          <button
            type="button"
            aria-label="Rotate right"
            className={button}
            onClick={() => rotate(angle + 15)}
          >
            <RotateCw size={16} />
          </button>
        </ViewportToolbarGroup>
      </ViewportToolbar>
    </div>
  );
}
