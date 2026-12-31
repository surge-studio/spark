'use client';

import { Slider } from '@base-ui/react/slider';
import { ChevronsLeftRight } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface PreviewCompareProps {
  before?: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (percent: number) => void;
  className?: string;
  labelsClassName?: string;
}

export function PreviewCompare({
  before,
  after,
  beforeLabel = 'Original',
  afterLabel = 'Edited',
  value,
  defaultValue = 50,
  onValueChange,
  className,
  labelsClassName,
}: PreviewCompareProps) {
  const [own, setOwn] = useState(defaultValue);
  const percent = Math.max(0, Math.min(100, value ?? own));

  const style: CSSProperties & { '--split': string } = {
    '--split': `${percent}%`,
  };

  return (
    <div
      data-slot="preview-compare"
      className={cn(
        'relative isolate aspect-video overflow-hidden select-none',
        className
      )}
      style={style}
    >
      <div
        data-slot="preview-after"
        className={cn(
          'absolute inset-0 flex items-center justify-center',
          before != null && '[clip-path:inset(0_0_0_var(--split))]'
        )}
      >
        {after}
      </div>
      {before != null && (
        <>
          <div
            data-slot="preview-before"
            className="pointer-events-none absolute inset-0 flex items-center justify-center [clip-path:inset(0_calc(100%_-_var(--split))_0_0)]"
          >
            {before}
          </div>
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-x-4 top-4 flex justify-between gap-2 text-xs font-medium',
              labelsClassName
            )}
          >
            <span
              className={cn(
                'bg-background/90 text-foreground truncate rounded px-2 py-1',
                percent < 15 && 'invisible'
              )}
            >
              {beforeLabel}
            </span>
            <span
              className={cn(
                'bg-background/90 text-foreground truncate rounded px-2 py-1',
                percent > 85 && 'invisible'
              )}
            >
              {afterLabel}
            </span>
          </div>
          <Slider.Root
            className="pointer-events-none absolute inset-0 z-10 touch-none"
            dir="ltr"
            min={0}
            max={100}
            step={1}
            value={percent}
            thumbAlignment="center"
            onPointerDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (
                event.key.startsWith('Arrow') ||
                ['Home', 'End', 'PageUp', 'PageDown'].includes(event.key)
              ) {
                event.stopPropagation();
              }
            }}
            onValueChange={(next) => {
              if (value === undefined) {
                setOwn(next);
              }

              onValueChange?.(next);
            }}
          >
            <Slider.Control className="relative flex size-full items-center">
              <Slider.Thumb
                data-slot="comparison-divider"
                aria-label="Comparison divider"
                aria-valuetext={`${percent}% ${beforeLabel}`}
                className="group pointer-events-auto flex h-full w-10 cursor-ew-resize touch-none items-center justify-center outline-none [&>*]:pointer-events-none"
              >
                <span
                  aria-hidden="true"
                  className="bg-primary/90 ring-primary-foreground/15 absolute h-full w-px ring-1"
                />
                <span
                  aria-hidden="true"
                  className="group-has-focus-visible:ring-ring bg-primary text-primary-foreground ring-primary-foreground/15 relative grid size-8 shrink-0 place-items-center rounded-full ring-1 group-has-focus-visible:ring-4"
                >
                  <ChevronsLeftRight className="size-4" />
                </span>
              </Slider.Thumb>
            </Slider.Control>
          </Slider.Root>
        </>
      )}
    </div>
  );
}
