'use client';

import { Pipette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { hex } from './color-space';

export type ColorSampler = (
  signal: AbortSignal
) => Promise<string | undefined | null>;

type NativeDropper = new () => {
  open: (options: { signal: AbortSignal }) => Promise<{ sRGBHex: string }>;
};

export function EyeDropperButton({
  sampler,
  onSample,
  disabled,
}: {
  sampler: boolean | ColorSampler;
  onSample: (color: string) => void;
  disabled: boolean;
}) {
  const [unavailable, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);

  const NativeEyeDropper = (
    globalThis as typeof globalThis & { EyeDropper?: NativeDropper }
  ).EyeDropper;

  useEffect(() => () => active.current?.abort(), []);

  if (!sampler || (!NativeEyeDropper && typeof sampler !== 'function')) {
    return null;
  }

  async function sample() {
    if (active.current || disabled) {
      return;
    }

    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    setBusy(true);
    setError(false);

    try {
      const result =
        typeof sampler === 'function'
          ? await sampler(signal)
          : NativeEyeDropper &&
            (await new NativeEyeDropper().open({ signal })).sRGBHex;

      if (signal.aborted || !result) {
        return;
      }

      const color = hex(result);

      if (color) {
        onSample(color);
      } else {
        setError(true);
      }
    } catch (error) {
      if (
        !signal.aborted &&
        (error as { name?: string } | null)?.name !== 'AbortError'
      ) {
        setError(true);
      }
    } finally {
      active.current = null;

      if (!signal.aborted) {
        setBusy(false);
      }
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Sample screen color"
        title="Sample screen color"
        aria-busy={busy}
        disabled={disabled || busy}
        onClick={sample}
        className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring grid size-8 shrink-0 place-items-center rounded-md outline-none focus-visible:ring-2 disabled:opacity-50"
      >
        <Pipette className="size-4" aria-hidden="true" />
      </button>
      {unavailable && (
        <span
          role="status"
          className="text-destructive order-last basis-full text-xs"
        >
          Sampling unavailable
        </span>
      )}
    </>
  );
}
