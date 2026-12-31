'use client';

import type { PointerEvent } from 'react';

import { toHex, type Hsb } from './color-space';
import { useFieldDrag } from './field-drag';

interface SpectrumProps {
  value: Hsb;
  disabled: boolean;
  onChange: (color: Hsb) => void;
  onCommit: (color: string) => void;
}

interface Gesture {
  start: Hsb;
  last: Hsb;
  rect: DOMRect;
  part: 'area' | 'hue';
}

const fraction = (n: number) => Math.max(0, Math.min(1, n));

const thumb =
  'absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_4px_#0009,inset_0_0_0_1px_#0003] outline-1 outline-black/40 sm:size-4.5';

// Keep each dimension independently reachable by keyboard and touch readers.
function Channel({
  label,
  value,
  max = 100,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  max?: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  const number = Math.round(value);
  const text = `${number}${max === 360 ? '°' : '%'}`;

  return (
    <span className="pointer-events-none">
      <input
        type="range"
        aria-label={label}
        aria-valuetext={text}
        disabled={disabled}
        min={0}
        max={max}
        step={1}
        value={number}
        onKeyDown={(event) => {
          // A rounded 100% can still represent #FEFEFE. Snap to the true endpoints.
          if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            onChange(event.key === 'Home' ? 0 : max);
          }
        }}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-2 left-2 z-10 hidden rounded-sm bg-black/85 px-2 py-1 text-xs font-medium text-white tabular-nums peer-focus-visible:block"
      >
        {label} {text}
      </span>
    </span>
  );
}

export function ColorSpectrum({
  value,
  disabled,
  onChange,
  onCommit,
}: SpectrumProps) {
  const drag = useFieldDrag<Gesture>(disabled, ({ start, last }, cancelled) => {
    if (cancelled) {
      onChange(start);
    } else if (toHex(last) !== toHex(start)) {
      onCommit(toHex(last));
    }
  });

  function move(event: PointerEvent) {
    const session = drag.active.current;

    if (session?.id !== event.pointerId) {
      return;
    }

    const { rect, part, start } = session.data;
    const x = fraction((event.clientX - rect.left) / rect.width);
    const y = fraction((event.clientY - rect.top) / rect.height);

    const next =
      part === 'hue'
        ? { ...start, hue: 360 * x }
        : { ...start, saturation: 100 * x, brightness: 100 * (1 - y) };

    session.data.last = next;
    onChange(next);
  }

  function beginDrag(event: PointerEvent, part: Gesture['part']) {
    const rect = event.currentTarget.getBoundingClientRect();

    if (drag.begin(event, { rect, part, start: value, last: value })) {
      event.preventDefault();
      event.currentTarget
        .querySelector('input')
        ?.focus({ preventScroll: true });

      if (
        event.target !== event.currentTarget.querySelector('[data-color-thumb]')
      ) {
        move(event);
      }
    }
  }

  function step(next: Hsb) {
    if (disabled || drag.active.current) {
      return;
    }

    onChange(next);

    if (toHex(value) !== toHex(next)) {
      onCommit(toHex(next));
    }
  }

  const hue = `hsl(${value.hue} 100% 50%)`;

  return (
    <div
      dir="ltr"
      className="flex min-h-24 min-w-0 flex-col gap-2 px-0.5 select-none [@media(max-height:44rem)]:group-has-[details[open]]/sheet:hidden"
    >
      <div
        role="group"
        aria-label="Saturation and brightness"
        data-slot="color-area"
        className="outline-ring relative h-[clamp(6rem,21dvh,12.5rem)] cursor-crosshair touch-none rounded-lg shadow-[inset_0_0_0_1px_#80808040] forced-color-adjust-none has-focus-visible:outline-2 has-focus-visible:outline-offset-4 max-sm:group-has-[details[open]]/sheet:h-[clamp(5rem,13dvh,8rem)] sm:h-40"
        style={{
          backgroundColor: hue,
          backgroundImage:
            'linear-gradient(to top, black, transparent), linear-gradient(to right, white, transparent)',
        }}
        onPointerDown={(event) => beginDrag(event, 'area')}
        onPointerMove={move}
        {...drag.handlers}
      >
        <Channel
          label="Saturation"
          value={value.saturation}
          disabled={disabled}
          onChange={(saturation) => step({ ...value, saturation })}
        />
        <Channel
          label="Brightness"
          value={value.brightness}
          disabled={disabled}
          onChange={(brightness) => step({ ...value, brightness })}
        />
        <div
          aria-hidden="true"
          data-color-thumb=""
          className={thumb}
          style={{
            left: `${value.saturation}%`,
            top: `${100 - value.brightness}%`,
            backgroundColor: toHex(value),
          }}
        />
      </div>
      <div
        data-slot="color-hue"
        className="outline-ring relative flex h-11 shrink-0 cursor-ew-resize touch-none items-center rounded-md forced-color-adjust-none has-focus-visible:outline-2 sm:h-9"
        onPointerDown={(event) => beginDrag(event, 'hue')}
        onPointerMove={move}
        {...drag.handlers}
      >
        <div
          className="h-3.5 w-full rounded-full"
          style={{
            background:
              'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)',
          }}
        />
        <Channel
          label="Hue"
          max={360}
          value={value.hue}
          disabled={disabled}
          onChange={(angle) => step({ ...value, hue: angle })}
        />
        <div
          aria-hidden="true"
          data-color-thumb=""
          className={thumb}
          style={{
            top: '50%',
            left: `${value.hue / 3.6}%`,
            backgroundColor: hue,
          }}
        />
      </div>
    </div>
  );
}
