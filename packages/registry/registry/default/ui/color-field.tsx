'use client';

import { Dialog } from '@base-ui/react/dialog';
import { Popover } from '@base-ui/react/popover';
import { Check, ChevronDown, X } from 'lucide-react';
import { useId, useRef, useState, useSyncExternalStore } from 'react';

import { cn } from '@/lib/utils';

import { usePalette } from './color-palette';
import { channels, hex, rgbHex, toHex, toHsb, type Hsb } from './color-space';
import { ColorSpectrum } from './color-spectrum';
import { EyeDropperButton, type ColorSampler } from './eye-dropper';
import { FieldReset } from './field-reset';
import { type PortalContainer, usePortalContainer } from './portal-container';
import { SliderField } from './slider-field';

export {
  ColorPaletteProvider,
  type ColorPaletteProviderProps,
} from './color-palette';

export type { ColorSampler } from './eye-dropper';

export interface ColorFieldProps {
  label: string;
  value?: string;
  defaultValue?: string;
  resetValue?: string;
  palette?: readonly string[];
  /** Keep the most recent committed colours. A provider shares them across fields. */
  recentLimit?: number;
  /** Opt into the browser eyedropper, or sample a host canvas. */
  eyeDropper?: boolean | ColorSampler;
  layout?: 'default' | 'compact';
  portalContainer?: PortalContainer;
  onValueChange?: (color: string) => void;
  onValueCommit?: (color: string) => void;
  id?: string;
  name?: string;
  className?: string;
  popoverClassName?: string;
  disabled?: boolean;
}

const compact = globalThis.matchMedia?.(
  '(width < 40rem), (width < 64rem) and (orientation: portrait), (height <= 31rem)'
);

function subscribe(listener: () => void) {
  compact?.addEventListener('change', listener);

  return () => compact?.removeEventListener('change', listener);
}

function HexInput({
  color,
  onAccept,
  ...props
}: {
  color: string;
  onAccept: (value: string) => void;
  id?: string;
  name?: string;
  disabled?: boolean;
  'aria-label'?: string;
}) {
  const [draft, setDraft] = useState<{ start: string; text: string }>();

  const text =
    draft?.start === color && !props.disabled ? draft.text : undefined;

  return (
    <input
      {...props}
      type="text"
      autoComplete="off"
      spellCheck={false}
      data-field-draft={text !== undefined || undefined}
      value={text ?? color}
      className="h-full w-[8ch] min-w-0 grow bg-transparent font-mono text-base uppercase outline-none sm:text-sm"
      onFocus={(event) => event.target.select()}
      onChange={(event) => setDraft({ start: color, text: event.target.value })}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) {
          return;
        }

        if (event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }

        if (event.key === 'Escape' && text !== undefined) {
          event.preventDefault();
          setDraft(undefined);
        }
      }}
      onBlur={() => {
        setDraft(undefined);
        const next = text === undefined ? undefined : hex(text);

        if (next && next !== color) {
          onAccept(next);
        }
      }}
    />
  );
}

const rgbLabels = ['Red', 'Green', 'Blue'];

export function ColorField({
  label,
  value,
  defaultValue,
  resetValue = defaultValue,
  palette,
  recentLimit,
  eyeDropper = false,
  layout = 'default',
  portalContainer,
  onValueChange,
  onValueCommit,
  id,
  name,
  className,
  popoverClassName,
  disabled = false,
}: ColorFieldProps) {
  const container = usePortalContainer(portalContainer);
  const { palette: sharedPalette, recent, remember } = usePalette(recentLimit);
  const [viewRecent, setViewRecent] = useState(false);
  const small = layout === 'compact';
  const autoId = useId();
  const inputId = id ?? autoId;
  const [own, setOwn] = useState(defaultValue ?? '#000000');
  const color = hex(value ?? own) ?? '#000000';
  const preset = resetValue && hex(resetValue);
  const [open, setOpen] = useState(false);

  const sheet = useSyncExternalStore(
    subscribe,
    () => compact?.matches ?? false,
    () => false
  );

  // Preserve the exact point when multiple positions encode the same hex.
  // External updates (undo, presets) always take precedence.
  const [selection, setSelection] = useState(() => toHsb(color));

  const point =
    toHex(selection) === color ? selection : toHsb(color, selection);

  const swatches = [
    ...new Set(
      (palette ?? sharedPalette).map(hex).filter((item) => item !== undefined)
    ),
  ];

  const showRecent = recent.length > 0 && (viewRecent || swatches.length === 0);
  const visible = showRecent ? recent : swatches;
  const rgb = channels(color);

  function commitColor(next: string) {
    remember(next);
    onValueCommit?.(next);
  }

  function update(next: string, commit = true, position?: Hsb) {
    if (disabled) {
      return;
    }

    setSelection(position ?? toHsb(next, point));

    if (next === color) {
      return;
    }

    if (value === undefined) {
      setOwn(next);
    }

    onValueChange?.(next);

    if (commit) {
      commitColor(next);
    }
  }

  const anchorRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const Trigger = sheet ? Dialog.Trigger : Popover.Trigger;
  const Close = sheet ? Dialog.Close : Popover.Close;
  const Title = sheet ? Dialog.Title : 'h2';

  const entry = (
    <div
      ref={anchorRef}
      data-slot="color-input"
      className={cn(
        'border-input bg-muted/50 focus-within:border-ring focus-within:ring-ring/50 flex h-9 items-center gap-1.5 rounded-md border px-1.5 focus-within:ring-[3px] @max-[15rem]/color:gap-1 @max-[15rem]/color:px-1 @max-[15rem]/color:[&_input]:w-[7.25ch]',
        small && 'size-9 justify-center p-1 @max-[15rem]/color:px-1'
      )}
    >
      <Trigger
        type="button"
        disabled={disabled}
        aria-label={`Choose ${label}`}
        aria-description={small ? color : undefined}
        title={small ? `${label} ${color}` : undefined}
        data-slot="color-swatch"
        className={cn(
          'ring-foreground/15 focus-visible:outline-ring relative size-6 shrink-0 rounded-sm ring-1 outline-offset-2 forced-color-adjust-none ring-inset focus-visible:outline-2 sm:size-5 @max-[15rem]/color:size-5',
          small && 'size-6 sm:size-6 @max-[15rem]/color:size-6'
        )}
        style={{ backgroundColor: color }}
      >
        <span
          aria-hidden="true"
          className="absolute -inset-1.5 pointer-fine:hidden"
        />
      </Trigger>
      {small ? (
        <input
          type="hidden"
          id={inputId}
          name={name}
          disabled={disabled}
          value={color}
        />
      ) : (
        <HexInput
          id={inputId}
          name={name}
          disabled={disabled}
          color={color}
          onAccept={update}
        />
      )}
    </div>
  );

  const content = (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-2 max-sm:landscape:-mx-1.5 max-sm:landscape:gap-1">
        <Title
          title={label}
          className="min-w-0 flex-1 truncate text-sm font-semibold"
        >
          {label}
        </Title>
        <div className="hover:bg-muted focus-within:ring-ring flex h-9 items-center gap-1.5 rounded-md px-1.5 focus-within:ring-2 max-sm:landscape:px-0">
          <span
            aria-hidden="true"
            className="ring-foreground/15 size-5 rounded-sm ring-1 forced-color-adjust-none ring-inset @max-[16rem]/picker:hidden"
            style={{ backgroundColor: color }}
          />
          <HexInput
            aria-label="Hex color"
            color={color}
            disabled={disabled}
            onAccept={update}
          />
        </div>
        {open && eyeDropper && (
          <EyeDropperButton
            sampler={eyeDropper}
            onSample={update}
            disabled={disabled}
          />
        )}
        <Close
          type="button"
          aria-label="Close color picker"
          className="text-muted-foreground hover:text-foreground hover:bg-accent focus-visible:ring-ring -my-1.5 -me-2 grid size-11 shrink-0 place-items-center rounded-md outline-none focus-visible:ring-2 sm:my-0 sm:-me-1.5 sm:size-8"
        >
          <X aria-hidden="true" className="size-4.5" />
        </Close>
      </div>
      <ColorSpectrum
        value={point}
        disabled={disabled}
        onChange={(next) => update(toHex(next), false, next)}
        onCommit={commitColor}
      />
      {swatches.length > 0 && recent.length > 0 && (
        <div
          role="group"
          aria-label="Swatch collection"
          className="text-muted-foreground -my-1 flex gap-3 text-xs"
        >
          {['Palette', 'Recent'].map((collection, index) => (
            <button
              key={collection}
              type="button"
              aria-pressed={(index === 1) === showRecent}
              onClick={() => setViewRecent(index === 1)}
              className="aria-pressed:text-foreground focus-visible:ring-ring h-7 rounded-sm font-medium outline-none focus-visible:ring-2"
            >
              {collection}
            </button>
          ))}
        </div>
      )}
      {visible.length > 0 && (
        <div
          role="group"
          aria-label={showRecent ? 'Recent colors' : 'Palette'}
          className="grid shrink-0 grid-cols-6 gap-2"
        >
          {visible.map((swatch) => (
            <button
              key={swatch}
              type="button"
              disabled={disabled}
              aria-label={swatch}
              aria-pressed={color === swatch}
              onClick={() => update(swatch)}
              className="ring-foreground/15 aria-pressed:outline-foreground focus-visible:ring-ring grid h-11 place-items-center rounded-md ring-1 outline-offset-2 forced-color-adjust-none ring-inset focus-visible:ring-2 aria-pressed:outline-2 sm:h-9"
              style={{ backgroundColor: swatch }}
            >
              {color === swatch && (
                <Check
                  aria-hidden="true"
                  className="size-4 rounded-full bg-black/70 stroke-white p-0.5"
                />
              )}
            </button>
          ))}
        </div>
      )}
      <details className="group/rgb border-border -mx-5 shrink-0 border-t px-5 sm:-mx-4 sm:px-4">
        <summary className="text-muted-foreground hover:text-foreground focus-visible:outline-ring flex min-h-12 cursor-pointer items-center justify-between gap-2 text-sm font-medium outline-offset-2 select-none focus-visible:outline-2 sm:min-h-11 [&::-webkit-details-marker]:hidden [@media(max-height:40rem)]:sm:min-h-9">
          RGB channels
          <ChevronDown
            aria-hidden="true"
            className="size-4 group-open/rgb:rotate-180"
          />
        </summary>
        <div className="grid gap-1.5 pb-3 [@media(max-height:40rem)]:sm:gap-1 [@media(max-height:40rem)]:sm:pb-2">
          {rgbLabels.map((channel, index) => {
            const replace = (n: number) =>
              rgbHex(
                rgb.map((channelValue, i) => (i === index ? n : channelValue))
              );

            return (
              <SliderField
                key={channel}
                label={channel}
                layout="inline"
                max={255}
                disabled={disabled}
                value={rgb[index]}
                onValueChange={(n) => update(replace(n), false)}
                onValueCommit={(n) => commitColor(replace(n))}
              />
            );
          })}
        </div>
      </details>
    </>
  );

  const panel = {
    ref: popupRef,
    // Keep the mobile keyboard closed until the user chooses hex or RGB.
    initialFocus: popupRef,
    'data-slot': 'color-picker',
  };

  const shared =
    'bg-popover text-popover-foreground border-border @container/picker z-50 flex flex-col gap-3 overflow-y-auto overscroll-contain border px-5 pt-4 shadow-xl outline-none sm:px-4 sm:pt-3';

  // Re-enabling a field should never reopen a dismissed picker.
  if (disabled && open) {
    setOpen(false);
  }

  const root = {
    open,
    onOpenChange(
      next: boolean,
      details: Dialog.Root.ChangeEventDetails | Popover.Root.ChangeEventDetails
    ) {
      const target = details.event.target;

      if (
        !next &&
        details.reason === 'escape-key' &&
        target instanceof Element &&
        target.hasAttribute('data-field-draft')
      ) {
        details.cancel();

        return;
      }

      setOpen(next);
    },
  };

  const presentation = sheet ? 'sheet' : 'popover';

  return (
    <div
      data-slot="color-field"
      data-layout={layout}
      data-picker={open ? presentation : undefined}
      data-disabled={disabled || undefined}
      className={cn(
        'text-foreground flex min-w-0 items-center gap-2 text-sm data-disabled:opacity-50',
        small ? 'w-fit shrink-0' : '@container/color',
        className
      )}
    >
      {!small && (
        <label
          htmlFor={inputId}
          className="min-w-0 flex-1 font-medium wrap-anywhere"
        >
          {label}
        </label>
      )}
      {sheet ? (
        <Dialog.Root {...root}>
          {entry}
          <Dialog.Portal container={container}>
            <Dialog.Backdrop className="fixed inset-0 z-50" />
            <Dialog.Popup
              {...panel}
              aria-describedby={undefined}
              className={cn(
                shared,
                'group/sheet fixed inset-x-0 bottom-0 mx-auto max-h-[85dvh] w-full max-w-md rounded-t-2xl pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_40px_rgb(0_0_0/0.14)]',
                'min-[30rem]:landscape:top-0 min-[30rem]:landscape:left-auto min-[30rem]:landscape:max-h-dvh min-[30rem]:landscape:max-w-[clamp(16rem,45vw,22rem)] min-[30rem]:landscape:rounded-none min-[30rem]:landscape:shadow-[-12px_0_40px_rgb(0_0_0/0.14)]',
                popoverClassName
              )}
            >
              {content}
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      ) : (
        <Popover.Root {...root}>
          {entry}
          <Popover.Portal container={container}>
            <Popover.Positioner
              anchor={anchorRef}
              align="end"
              sideOffset={8}
              collisionPadding={12}
              collisionAvoidance={{
                side: 'flip',
                align: 'shift',
                fallbackAxisSide: 'none',
              }}
              className="z-50"
            >
              <Popover.Popup
                {...panel}
                aria-label={label}
                className={cn(
                  shared,
                  'data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 origin-(--transform-origin) motion-reduce:animate-none',
                  'max-h-(--available-height) w-80 max-w-(--available-width) rounded-xl pb-0 [@media(max-height:40rem)]:gap-1.5',
                  popoverClassName
                )}
              >
                {content}
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      )}
      {preset && (
        <FieldReset
          label={label}
          preset={preset}
          disabled={disabled || preset === color}
          onReset={() => update(preset)}
        />
      )}
    </div>
  );
}
