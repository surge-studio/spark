'use client';

import { createContext, useContext, type ReactNode } from 'react';

import { hex } from './color-space';
import { useStudioPreference } from './studio-preference';

function validColors(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (color): color is string =>
        typeof color === 'string' && hex(color) === color
    )
  );
}

function useRecents(limit: number, storageKey?: string) {
  const [colors, setColors] = useStudioPreference<string[]>(
    storageKey,
    [],
    validColors
  );

  const capacity = Math.max(0, Math.floor(limit));

  return {
    recent: colors.slice(0, capacity),
    remember(next: string) {
      if (capacity && next !== colors[0]) {
        setColors(
          [next, ...colors.filter((item) => item !== next)].slice(0, capacity)
        );
      }
    },
  };
}

const Palette = createContext<
  | (ReturnType<typeof useRecents> & {
      palette: readonly string[];
    })
  | null
>(null);

export interface ColorPaletteProviderProps {
  children: ReactNode;
  palette?: readonly string[];
  recentLimit?: number;
  storageKey?: string;
}

export function ColorPaletteProvider({
  children,
  palette = [],
  recentLimit = 6,
  storageKey,
}: ColorPaletteProviderProps) {
  const recents = useRecents(recentLimit, storageKey);

  return (
    <Palette.Provider value={{ palette, ...recents }}>
      {children}
    </Palette.Provider>
  );
}

export function usePalette(limit?: number) {
  const group = useContext(Palette);
  const local = useRecents(limit ?? 0);
  const { recent, remember } = group ?? local;

  return {
    palette: group?.palette ?? [],
    recent: limit === undefined ? recent : recent.slice(0, Math.max(0, limit)),
    remember,
  };
}
