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

function supportsEyeDropper(
  scope: typeof globalThis
): scope is typeof globalThis & { EyeDropper: NativeDropper } {
  return 'EyeDropper' in scope && typeof scope.EyeDropper === 'function';
}

function resolveSampler(
  setting: boolean | ColorSampler,
  scope = globalThis
): ColorSampler | undefined {
  if (setting !== true) {
    return setting || undefined;
  }

  if (!supportsEyeDropper(scope)) {
    return;
  }

  const { EyeDropper } = scope;

  return async (signal) => (await new EyeDropper().open({ signal })).sRGBHex;
}

function wasCancelled(error: unknown): error is { name: 'AbortError' } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'AbortError'
  );
}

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

  const readColor = resolveSampler(sampler);

  useEffect(() => () => active.current?.abort(), []);

  if (!readColor) {
    return null;
  }

  const sample = async () => {
    if (active.current || disabled) {
      return;
    }

    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    setBusy(true);
    setError(false);

    try {
      const result = await readColor(signal);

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
      if (!signal.aborted && !wasCancelled(error)) {
        setError(true);
      }
    } finally {
      active.current = null;

      if (!signal.aborted) {
        setBusy(false);
      }
    }
  };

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
