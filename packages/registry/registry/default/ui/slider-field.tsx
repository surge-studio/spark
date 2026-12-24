'use client';

import { Slider } from '@base-ui/react/slider';
import { MoveHorizontal } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

import { useFieldDrag } from './field-drag';
import { FieldReset } from './field-reset';

interface Gesture {
  start: number;
  last: number;
  origin?: { x: number; y: number };
}

export interface SliderFieldProps {
  label: string;
  value?: number;
  defaultValue?: number;
  resetValue?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** Drag the label horizontally to adjust by one step per pixel. */
  scrub?: boolean;
  layout?: 'stacked' | 'inline' | 'filled' | 'compact';
  /** Show tick marks at step boundaries. */
  ticks?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  className?: string;
  'aria-describedby'?: string;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
}

function decimals(n: number) {
  const [coefficient, exponent = '0'] = String(n).split('e');
  return (coefficient.split('.')[1]?.length ?? 0) - Number(exponent);
}

// Whole ticks preserve fractional offsets such as 0.05 + N × 0.1.
function range(min: number, max: number, step: number) {
  const factor =
    10 ** Math.max(0, decimals(min), decimals(max), decimals(step));
  const start = Math.round(min * factor);
  const end = Math.round(max * factor);
  const stride = Math.round(step * factor);
  if (
    ![start, end, end - start, stride].every(Number.isSafeInteger) ||
    end <= start ||
    stride <= 0
  ) {
    throw new RangeError(
      'SliderField requires a finite increasing range and a positive step within safe decimal precision.'
    );
  }
  const count = Math.ceil((end - start) / stride);
  const at = (tick: number) =>
    Math.min(end, start + Math.max(0, tick) * stride) / factor;
  const tick = (value: number) => {
    if (value >= max) {
      return count;
    }
    if (value <= min || !Number.isFinite(value)) {
      return 0;
    }
    // Include the endpoint even when the last interval is shorter than a step.
    const nearest = Math.round(
      (value * factor - start) / stride + Number.EPSILON * count
    );
    return value >= (at(count - 1) + max) / 2 ? count : nearest;
  };
  // Keep both endpoints representable in the native range input.
  // The field handles snapping when the last interval is shorter than a step.
  const trackStep = (end - start) % stride === 0 ? step : 1 / factor;
  return {
    at,
    tick,
    count,
    trackStep,
    snap: (value: number) => at(tick(value)),
  };
}

function parse(text: string) {
  const decimal = text.trim().replace(',', '.');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/u.test(decimal) &&
    Number.isFinite(Number(decimal))
    ? Number(decimal)
    : undefined;
}

export function SliderField({
  label,
  id,
  name,
  className,
  value,
  defaultValue,
  resetValue = defaultValue,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  scrub = true,
  layout = 'stacked',
  ticks = false,
  disabled = false,
  'aria-describedby': description,
  onValueChange,
  onValueCommit,
}: SliderFieldProps) {
  const filled = layout === 'filled';
  const compact = layout === 'compact';
  const bar = filled || compact;
  const autoId = React.useId();
  const inputId = id ?? autoId;
  const integerWidth = Math.max(
    String(Math.trunc(min)).length,
    String(Math.trunc(max)).length
  );
  const precision = Math.max(0, decimals(step), decimals(min), decimals(max));
  const characters = Math.max(
    layout === 'inline' ? 3 : 5,
    String(max).length,
    integerWidth + (precision ? 1 + precision : 0)
  );
  const labelId = `${inputId}-label`;
  const { at, tick, count, trackStep, snap } = range(min, max, step);
  const [ownValue, setOwnValue] = React.useState(defaultValue ?? min);
  const current = snap(value ?? ownValue);
  const preset = resetValue === undefined ? undefined : snap(resetValue);
  const [draft, setDraft] = React.useState<{ initial: number; text: string }>();
  const text = draft?.initial === current && !disabled ? draft.text : undefined;
  const numberInput = React.useRef<HTMLInputElement>(null);
  const scrubbed = React.useRef(false);
  const [scrubbing, setScrubbing] = React.useState(false);
  const drag = useFieldDrag<Gesture>(disabled, ({ start, last }, cancelled) => {
    setScrubbing(false);
    if (start === last) {
      return;
    }
    if (cancelled) {
      preview(start);
    } else {
      onValueCommit?.(last);
    }
  });

  function preview(next: number) {
    setDraft(undefined);
    if (value === undefined) {
      setOwnValue(next);
    }
    onValueChange?.(next);
  }

  function change(next: number) {
    setDraft(undefined);
    const gesture = drag.active.current?.data;
    if (disabled || next === (gesture?.last ?? current)) {
      return;
    }
    if (gesture) {
      gesture.last = next;
    }
    preview(next);
    if (!gesture) {
      onValueCommit?.(next);
    }
  }

  function beginScrub(event: React.PointerEvent<HTMLLabelElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.active.current) {
      return;
    }
    scrubbed.current = false;
    numberInput.current?.blur();
    const start = current;
    drag.begin(event, {
      start,
      last: start,
      origin: { x: event.clientX, y: event.clientY },
    });
  }

  function scrubLabel(event: React.PointerEvent<HTMLLabelElement>) {
    const session = drag.active.current;
    if (session?.id !== event.pointerId || !session.data.origin) {
      return;
    }
    const { origin, start } = session.data;
    const delta = event.clientX - origin.x;
    if (!scrubbed.current) {
      const threshold = event.pointerType === 'touch' ? 7 : 3;
      if (
        Math.abs(delta) < threshold ||
        Math.abs(delta) < Math.abs(event.clientY - origin.y)
      ) {
        return;
      }
      scrubbed.current = true;
      setScrubbing(true);
    }
    change(at(tick(start) + Math.round(delta)));
  }

  function handleKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) {
      return;
    }
    const index = tick(parse(text ?? '') ?? current);
    const stride = event.shiftKey ? 10 : 1;
    switch (event.key) {
      case 'ArrowUp': {
        change(at(index + stride));
        break;
      }
      case 'ArrowDown': {
        change(at(index - stride));
        break;
      }
      case 'PageUp': {
        change(at(index + 10));
        break;
      }
      case 'PageDown': {
        change(at(index - 10));
        break;
      }
      case 'Home': {
        change(min);
        break;
      }
      case 'End': {
        change(max);
        break;
      }
      case 'Escape': {
        setDraft(undefined);
        break;
      }
      case 'Enter': {
        event.currentTarget.blur();
        break;
      }
      default: {
        return;
      }
    }
    event.preventDefault();
  }

  const valueText = (n: number) => String(n) + unit;
  const reset = preset !== undefined && (
    <FieldReset
      label={label}
      preset={valueText(preset)}
      disabled={disabled || current === preset}
      onReset={() => change(preset)}
      className={cn(filled && 'self-end', layout === 'stacked' && 'self-start')}
    />
  );
  // Keep large ranges bounded. Every visible mark is a real selectable value.
  const tickStride = Math.ceil(count / 48);
  const marks =
    ticks &&
    Array.from({ length: Math.ceil(count / tickStride) - 1 }, (_, i) => {
      const index = (i + 1) * tickStride;
      const stop = at(index);
      return (
        <span
          aria-hidden="true"
          key={stop}
          data-slot="slider-tick"
          data-value={stop}
          className={cn(
            'pointer-events-none absolute w-px -translate-x-1/2',
            bar ? 'bg-foreground/35' : 'bg-foreground/45',
            !bar && 'inset-y-0',
            filled && 'top-1/2 h-3 -translate-y-1/2 rounded-full',
            filled && count > 16 && (i + 1) % 5 !== 0 && 'h-1.5',
            compact && 'bottom-0 h-1',
            !compact && stop < current && 'bg-primary-foreground/55',
            !compact && stop === current && 'invisible'
          )}
          style={{ insetInlineStart: `${(100 * (stop - min)) / (max - min)}%` }}
        />
      );
    });
  // Nest the filled thumb in the padded track so its centre matches the fill.
  // Extend the hit area over the inset grip to preserve the grab offset.
  const thumb = (
    <Slider.Thumb
      data-slot={bar ? 'slider-bar-thumb' : 'slider-thumb'}
      aria-labelledby={labelId}
      aria-describedby={description}
      aria-valuetext={valueText(current)}
      className={cn(
        !bar &&
          'border-primary bg-background ring-ring/50 block size-4 shrink-0 rounded-full border shadow-sm transition-shadow outline-none hover:ring-4 has-focus-visible:ring-4',
        compact && 'pointer-events-none h-full w-1',
        filled &&
          'h-full w-1 before:absolute before:inset-y-0 before:-start-2.5 before:w-3'
      )}
    />
  );
  const track = (
    <Slider.Root
      data-slot="slider"
      id={compact ? inputId : undefined}
      name={compact ? name : undefined}
      className={cn('w-full min-w-0', layout !== 'inline' && 'col-span-full')}
      disabled={disabled}
      min={min}
      max={max}
      step={trackStep}
      largeStep={step * 10}
      thumbAlignment="center"
      value={current}
      onValueChange={(next, details) => {
        // A cancelled drag can still produce pointer moves until release.
        if (
          (details.reason === 'drag' || details.reason === 'track-press') &&
          !drag.active.current
        ) {
          details.cancel();
          return;
        }
        if (trackStep !== step && details.reason === 'keyboard') {
          const { key, shiftKey } = details.event;
          if (key !== 'Home' && key !== 'End') {
            const jump = shiftKey || key.startsWith('Page') ? 10 : 1;
            change(at(tick(current) + Math.sign(next - current) * jump));
            return;
          }
        }
        change(snap(next));
      }}
    >
      <Slider.Control
        data-slot="slider-control"
        className={cn(
          'relative flex w-full items-center select-none',
          bar
            ? 'border-input bg-muted ring-ring/50 has-focus-visible:border-ring isolate h-9 touch-pan-y rounded-lg border shadow-xs has-focus-visible:ring-[3px] pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.25 pointer-coarse:after:-z-10'
            : 'h-8 touch-none sm:h-6',
          bar && !disabled && 'cursor-ew-resize',
          filled && 'p-0.5'
        )}
        onPointerDown={(event) =>
          drag.begin(event, { start: current, last: current })
        }
        {...drag.handlers}
      >
        <Slider.Track
          data-slot="slider-track"
          className={cn(
            'relative grow overflow-hidden',
            !bar && 'bg-muted h-1.5 rounded-full',
            filled &&
              'before:bg-primary h-full rounded-md before:absolute before:inset-y-1.5 before:start-0.5 before:w-[3px] before:rounded-full',
            compact && 'h-full rounded-[inherit]'
          )}
        >
          <Slider.Indicator
            data-slot="slider-range"
            className={cn(
              'relative h-full',
              compact
                ? 'bg-primary/20 border-primary/40 border-e'
                : 'bg-primary',
              filled && 'overflow-hidden rounded-md shadow-xs'
            )}
          >
            {filled && (
              <span
                aria-hidden="true"
                data-slot="slider-grip"
                className="bg-primary-foreground pointer-events-none absolute inset-y-1.5 end-1.5 z-10 w-[3px] rounded-full"
              />
            )}
          </Slider.Indicator>
          {marks}
          {filled && thumb}
        </Slider.Track>
        {!filled && thumb}
      </Slider.Control>
    </Slider.Root>
  );
  return (
    <div
      data-slot="slider-field"
      data-layout={layout}
      role="group"
      aria-labelledby={labelId}
      data-disabled={disabled || undefined}
      className={cn(
        'text-foreground @container/field flex min-w-0 items-center gap-2 text-sm data-disabled:opacity-50',
        className
      )}
    >
      {compact ? (
        <div className="relative min-w-0 flex-1">
          {track}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-between gap-1.5 px-3 font-medium select-none">
            <span id={labelId} className="min-w-0 truncate">
              {label}
            </span>
            <span
              aria-hidden="true"
              data-slot="slider-value"
              className="shrink-0 tabular-nums"
            >
              {valueText(current)}
            </span>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            'grid min-w-0 flex-1 items-center gap-x-2',
            filled && 'pointer-coarse:gap-y-1',
            layout === 'inline'
              ? 'grid-cols-[fit-content(48%)_minmax(1.5rem,1fr)_auto] gap-x-3 @max-[17rem]/field:gap-x-1.5'
              : 'grid-cols-[minmax(0,1fr)_auto]'
          )}
        >
          <label
            id={labelId}
            htmlFor={inputId}
            data-slot="slider-label"
            data-scrubbing={scrubbing || undefined}
            title={
              scrub && !disabled ? 'Drag to adjust, click to type' : undefined
            }
            onPointerDown={scrub && !disabled ? beginScrub : undefined}
            onPointerMove={scrubLabel}
            {...drag.handlers}
            onClick={(event) => {
              // A true click still activates the associated numeric input.
              if (scrubbed.current && event.detail !== 0) {
                event.preventDefault();
              }
              scrubbed.current = false;
            }}
            className={cn(
              'w-fit min-w-0 font-medium wrap-anywhere',
              scrub &&
                !disabled &&
                'group/label hover:bg-accent hover:text-accent-foreground data-scrubbing:bg-accent data-scrubbing:text-accent-foreground -ms-1.5 flex min-h-9 cursor-ew-resize touch-pan-y items-center gap-1.5 rounded-md px-1.5 select-none'
            )}
          >
            <span className="min-w-0">{label}</span>
            {scrub && !disabled && (
              <MoveHorizontal
                className={cn(
                  'text-muted-foreground pointer-events-none size-3.5 shrink-0 opacity-0 group-hover/label:opacity-100 group-data-scrubbing/label:opacity-100',
                  preset !== undefined && '@max-[17rem]/field:hidden'
                )}
                aria-hidden="true"
              />
            )}
          </label>
          {layout === 'inline' && track}
          <div
            data-slot="slider-input"
            className={cn(
              'focus-within:border-ring focus-within:ring-ring/50 flex h-9 items-center rounded-md tabular-nums focus-within:ring-[3px]',
              filled
                ? 'hover:bg-muted -me-1.5 px-1.5 font-medium'
                : 'border-input bg-muted/50 gap-1.5 border px-2'
            )}
          >
            <input
              ref={numberInput}
              id={inputId}
              name={name}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              role="spinbutton"
              data-field-draft={text !== undefined || undefined}
              disabled={disabled}
              aria-valuenow={current}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuetext={valueText(current)}
              aria-describedby={description}
              value={text ?? (filled ? current.toFixed(precision) : current)}
              onChange={(event) =>
                setDraft({ initial: current, text: event.target.value })
              }
              onBlur={() => change(snap(parse(text ?? '') ?? current))}
              onFocus={(event) => event.target.select()}
              onKeyDown={handleKey}
              style={{ width: `${characters}ch` }}
              className="h-full min-w-0 grow bg-transparent text-right text-base outline-none sm:text-sm"
            />
            {unit && (
              <span
                aria-hidden="true"
                className={cn(
                  'select-none',
                  filled
                    ? 'text-base whitespace-pre sm:text-sm'
                    : 'text-muted-foreground'
                )}
              >
                {unit}
              </span>
            )}
          </div>
          {layout !== 'inline' && track}
        </div>
      )}
      {reset}
    </div>
  );
}
