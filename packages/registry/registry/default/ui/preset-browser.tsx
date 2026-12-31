'use client';

import {
  ArrowUpRight,
  Grid2x2,
  List,
  Scaling,
  Search,
  SearchX,
  Star,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { Button } from './button';
import { Input } from './input';
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from './popover';
import {
  AppliedFilters,
  BrowserFilters,
  type BrowserPreset,
  emptySearch,
  FilterMenu,
  matches,
  type PresetFilters,
} from './preset-filters';
import { PresetPicker } from './preset-picker';
import { useStudioPreference } from './studio-preference';
import { useStudioSize } from './studio-size';
import { ToggleGroup, ToggleGroupItem } from './toggle-group';

export type { BrowserPreset } from './preset-filters';

type Layout = 'grid' | 'list';

export function PresetLayoutSwitch({
  layout,
  onChange,
}: {
  layout: Layout;
  onChange: (layout: Layout) => void;
}) {
  return (
    <ToggleGroup
      value={[layout]}
      size="sm"
      onValueChange={([next]) => {
        if (next === 'list' || next === 'grid') {
          onChange(next);
        }
      }}
      aria-label="Library layout"
      className="text-muted-foreground"
      spacing={1}
    >
      <ToggleGroupItem
        aria-label="Grid view"
        title="Grid view"
        value="grid"
        className="aria-pressed:text-foreground size-8 px-1.5 pointer-coarse:size-9"
      >
        <Grid2x2 />
      </ToggleGroupItem>
      <ToggleGroupItem
        aria-label="List view"
        title="List view"
        value="list"
        className="aria-pressed:text-foreground size-8 px-1.5 pointer-coarse:size-9"
      >
        <List />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

const sizes = ['Small', 'Medium', 'Large'] as const;

export interface PresetBrowserState extends PresetFilters {
  layout: Layout;
  thumbnailSize: 'small' | 'medium' | 'large';
  favoritesOnly: boolean;
}

export const initialPresetBrowserState: PresetBrowserState = {
  ...emptySearch,
  layout: 'grid',
  thumbnailSize: 'medium',
  favoritesOnly: false,
};

export interface PresetBrowserProps {
  options: readonly BrowserPreset[];
  label?: string;
  /** Use a specific noun such as “material” in search and result counts. */
  itemLabel?: string;
  itemsLabel?: string;
  categoryIcons?: Record<string, ReactNode>;
  variant?: 'full' | 'sidebar';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** With an activation callback each option is a button instead of a radio. */
  onActivate?: (value: string) => void;
  onBrowse?: () => void;
  state?: PresetBrowserState;
  defaultState?: Partial<PresetBrowserState>;
  onStateChange?: (state: PresetBrowserState) => void;
  /** Optional persistent key for the user's favorite IDs. */
  storageKey?: string;
  favorites?: readonly string[];
  defaultFavorites?: readonly string[];
  onFavoritesChange?: (favorites: string[]) => void;
  titleId?: string;
  browseId?: string;
  className?: string;
  pickerClassName?: string;
}

function validFavorites(input: unknown): input is string[] {
  return (
    Array.isArray(input) &&
    input.every((item): item is string => typeof item === 'string')
  );
}

// Scroll the selected item into view when a panel reopens or changes size.
// Only move the browser's own scroll area, never the document or canvas.
function useRevealPreset(
  value: string | undefined,
  layout: Layout,
  thumbnailSize: string
) {
  const results = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = results.current;

    if (!node) {
      return;
    }

    function reveal() {
      if (!node?.clientWidth) {
        return;
      }

      const active = node.querySelector<HTMLElement>(
        '[data-slot="preset-option"][aria-checked=true], [data-slot="preset-option"][aria-current=true]'
      );

      if (!active) {
        return;
      }

      const area =
        node.scrollHeight > node.clientHeight ? node : node.parentElement;

      if (!area) {
        return;
      }

      const rect = active.getBoundingClientRect();
      const panel = area.getBoundingClientRect();

      if (rect.top < panel.top) {
        area.scrollTop += rect.top - panel.top - 4;
      } else if (rect.bottom > panel.bottom) {
        area.scrollTop += rect.bottom - panel.bottom + 4;
      }
    }

    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(node);

    return () => observer.disconnect();
  }, [value, layout, thumbnailSize]);

  return results;
}

export function PresetBrowser({
  options,
  label = 'Presets',
  itemLabel: singular = 'preset',
  itemsLabel: plural = `${singular}s`,
  categoryIcons,
  variant = 'sidebar',
  value,
  defaultValue,
  onValueChange,
  onActivate,
  onBrowse,
  state: controlled,
  defaultState,
  onStateChange,
  favorites,
  defaultFavorites = [],
  onFavoritesChange,
  storageKey,
  titleId,
  browseId,
  className,
  pickerClassName,
}: PresetBrowserProps) {
  const { ref, width, height } = useStudioSize();

  const [own, setOwn] = useState<PresetBrowserState>({
    ...initialPresetBrowserState,
    ...defaultState,
  });

  const state = controlled ?? own;
  const { layout, thumbnailSize, favoritesOnly } = state;

  const [saved, save] = useStudioPreference<string[]>(
    favorites === undefined ? storageKey : undefined,
    [...defaultFavorites],
    validFavorites
  );

  const flagged = new Set(favorites ?? saved);
  const [localValue, setLocalValue] = useState(defaultValue);
  const selected = value ?? localValue;
  const full = variant === 'full';
  const grid = layout === 'grid';

  const categories = [
    ...new Set(
      options.flatMap((item) => (item.category ? [item.category] : []))
    ),
  ];

  const tags = [
    ...new Set(options.flatMap((item) => item.tags ?? [])),
  ].toSorted();

  const canFilter = Boolean(categories.length || tags.length);
  const inlineFilters = full && width >= 768 && canFilter;
  const input = useRef<HTMLInputElement>(null);
  const results = useRevealPreset(selected, layout, thumbnailSize);

  const eligible = favoritesOnly
    ? options.filter((item) => flagged.has(item.value))
    : options;

  const filtered = eligible.filter((item) => matches(item, state));
  const title = singular.charAt(0).toUpperCase() + singular.slice(1);
  const count = filtered.length;
  const scrollAll = height > 0 && height < 344;
  const fullGridWidths = width >= 670 ? [156, 208, 280] : [105, 134, 198];
  const gridWidths = full ? fullGridWidths : [68, 92, 136];
  const sizeIndex = ['small', 'medium', 'large'].indexOf(thumbnailSize);
  const thumbSizes = full ? [40, 60, 80] : [32, 44, 64];

  const style: React.CSSProperties & {
    '--preset-min': string;
    '--preset-thumb': string;
  } = {
    '--preset-min': `${gridWidths[sizeIndex]}px`,
    '--preset-thumb': `${thumbSizes[sizeIndex]}px`,
  };

  const wide = full && width >= 1024;

  function change(partial: Partial<PresetBrowserState>) {
    const next = { ...state, ...partial };

    if (!controlled) {
      setOwn(next);
    }

    onStateChange?.(next);
  }

  function select(next: string) {
    if (value === undefined) {
      setLocalValue(next);
    }

    if (onActivate) {
      onActivate(next);
    } else {
      onValueChange?.(next);
    }
  }

  function toggleFavorite(key: string) {
    const next = new Set(flagged);

    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }

    if (favorites === undefined) {
      save([...next]);
    }

    onFavoritesChange?.([...next]);
  }

  useEffect(() => {
    if (results.current) {
      results.current.scrollTop = 0;
    }
  }, [state.query, state.category, state.tags, favoritesOnly, results]);

  const filters = {
    query: state.query,
    category: state.category,
    tags: state.tags,
  };

  const controls = {
    filters,
    onChange: change,
    options: eligible,
    categories,
    tags,
    categoryIcons,
    singular,
    plural,
  };

  const layoutSwitch = (
    <div className="flex shrink-0 items-center gap-1">
      <PresetLayoutSwitch
        layout={layout}
        onChange={(next) => change({ layout: next })}
      />
      <Popover>
        <PopoverTrigger
          render={
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              title="Thumbnail size"
              aria-label="Thumbnail size"
              className="text-muted-foreground"
            />
          }
        >
          <Scaling />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-fit gap-2 p-3">
          <PopoverTitle className="text-sm">Thumbnail size</PopoverTitle>
          <ToggleGroup
            size="sm"
            aria-label="Thumbnail size"
            value={[thumbnailSize]}
            onValueChange={([next]) => {
              if (next === 'small' || next === 'medium' || next === 'large') {
                change({ thumbnailSize: next });
              }
            }}
          >
            {sizes.map((size) => (
              <ToggleGroupItem key={size} value={size.toLowerCase()}>
                {size}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </PopoverContent>
      </Popover>
    </div>
  );

  const search = (
    <div
      className={cn(
        'flex min-w-0 items-center gap-2',
        full && 'w-full max-w-full'
      )}
    >
      <div className="relative flex min-w-0 flex-1 items-center">
        <Search
          aria-hidden="true"
          className="text-muted-foreground pointer-events-none absolute start-2.5 size-4"
        />
        <Input
          ref={input}
          value={state.query}
          onChange={(event) => change({ query: event.target.value })}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) {
              return;
            }

            if (
              event.key === 'Enter' &&
              filtered.length === 1 &&
              !filtered[0].disabled
            ) {
              event.preventDefault();
              select(filtered[0].value);
            }

            if (event.key === 'Escape' && state.query) {
              event.preventDefault();
              event.stopPropagation();
              change({ query: '' });
            }
          }}
          type="search"
          aria-label={`Search ${plural}`}
          placeholder={
            full && width >= 371 && tags.length
              ? 'Search names or #tags'
              : 'Search'
          }
          autoComplete="off"
          className="bg-muted/40 dark:bg-muted/40 ps-8 pe-7 shadow-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {state.query && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Clear search"
            className="text-muted-foreground absolute end-1.5"
            onClick={() => {
              change({ query: '' });
              input.current?.focus();
            }}
          >
            <X />
          </Button>
        )}
      </div>
      <Button
        type="button"
        size="icon"
        variant={favoritesOnly ? 'secondary' : 'outline'}
        aria-label="Favorites"
        aria-pressed={favoritesOnly}
        title={favoritesOnly ? 'Show all' : 'Show favorites'}
        className="text-muted-foreground aria-pressed:text-foreground"
        onClick={() => change({ favoritesOnly: !favoritesOnly })}
      >
        <Star className={favoritesOnly ? 'fill-current' : undefined} />
      </Button>
      {canFilter && !inlineFilters && (
        <FilterMenu {...controls} count={count} />
      )}
    </div>
  );

  return (
    <div
      ref={ref}
      role={full ? 'region' : 'complementary'}
      data-slot="preset-browser"
      data-variant={variant}
      data-thumbnail-size={thumbnailSize}
      aria-label={`${title} library`}
      style={style}
      className={cn('flex h-full min-h-0 min-w-0', className)}
    >
      {inlineFilters && (
        <aside
          aria-label={`Filter ${plural}`}
          className="bg-card w-60 shrink-0 overflow-y-auto overscroll-contain border-e px-6 py-7 xl:w-64"
        >
          <BrowserFilters {...controls} />
        </aside>
      )}
      <div
        data-slot="preset-body"
        className={cn(
          'flex min-h-0 min-w-0 flex-1 flex-col',
          scrollAll && 'overflow-y-auto overscroll-contain'
        )}
      >
        <div
          className={cn(
            'flex shrink-0 flex-col gap-3',
            full ? 'px-4 py-5 sm:gap-4 sm:px-7 sm:py-6 xl:px-9 xl:py-7' : 'p-4'
          )}
        >
          {full ? (
            <div
              className={cn(
                'grid items-center gap-x-3 gap-y-4',
                wide
                  ? 'grid-cols-[1fr_minmax(14rem,23rem)_auto]'
                  : 'grid-cols-[minmax(0,1fr)_auto]'
              )}
            >
              <h1
                id={titleId}
                tabIndex={-1}
                className={cn(
                  'font-semibold tracking-tight outline-none',
                  width && width < 405
                    ? 'text-lg'
                    : 'text-2xl lg:text-[1.75rem]'
                )}
              >
                {label}
              </h1>
              <div className={cn(!wide && 'col-span-full')}>{search}</div>
              <div className={cn(!wide && 'col-start-2 row-start-1')}>
                {layoutSwitch}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-1">
                <h2 className="min-w-0 truncate text-sm font-semibold">
                  {onBrowse ? (
                    <Button
                      type="button"
                      id={browseId}
                      onClick={onBrowse}
                      variant="ghost"
                      size="sm"
                      className="max-w-full gap-1.5 px-0 font-semibold"
                    >
                      <span className="truncate">Browse presets</span>
                      <ArrowUpRight className="text-muted-foreground size-3.5" />
                    </Button>
                  ) : (
                    label
                  )}
                </h2>
                {layoutSwitch}
              </div>
              {search}
            </>
          )}
          <AppliedFilters {...controls} />
        </div>
        <div
          data-slot="preset-results"
          ref={results}
          className={cn(
            'min-h-0 px-4 pt-0.5 pb-5',
            scrollAll
              ? 'flex-none'
              : 'flex-1 overflow-y-auto overscroll-contain',
            full && 'sm:px-7 sm:pb-8 xl:px-9'
          )}
        >
          <span className="sr-only" role="status">
            {count} {count === 1 ? singular : plural}
          </span>
          {count ? (
            <PresetPicker
              label={label}
              layout={layout}
              value={selected}
              className={cn(
                grid &&
                  'grid-cols-[repeat(auto-fill,minmax(min(var(--preset-min),100%),1fr))]',
                grid && full && 'gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-6',
                !grid &&
                  '[&_[data-slot=preset-thumbnail]]:size-(--preset-thumb)',
                full &&
                  '[&_[data-slot=preset-option]]:text-start [&_[data-slot=preset-option]]:text-sm [&_[data-slot=preset-option]]:font-medium',
                pickerClassName
              )}
              {...(onActivate
                ? { onActivate: select }
                : { onValueChange: select })}
              options={filtered}
              renderAction={(option) => (
                <label
                  title={
                    flagged.has(option.value)
                      ? 'Remove from favorites'
                      : 'Add to favorites'
                  }
                  className={cn(
                    'text-muted-foreground focus-within:ring-ring relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-md focus-within:ring-2',
                    grid &&
                      'bg-background/80 text-foreground absolute start-1.5 top-1.5 backdrop-blur-sm',
                    grid &&
                      !flagged.has(option.value) &&
                      'group-focus-within/preset:opacity-100 group-hover/preset:opacity-100 motion-safe:transition-opacity pointer-fine:opacity-0'
                  )}
                >
                  <input
                    type="checkbox"
                    aria-label={`Favorite ${option.label}`}
                    className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                    checked={flagged.has(option.value)}
                    onChange={() => toggleFavorite(option.value)}
                  />
                  <Star
                    aria-hidden="true"
                    className="pointer-events-none size-4 peer-checked:fill-current"
                  />
                </label>
              )}
            />
          ) : (
            <div className="text-muted-foreground flex flex-col items-center gap-3 py-7 text-sm">
              <SearchX aria-hidden="true" className="size-5" />
              {favoritesOnly && !flagged.size
                ? 'No favorites yet'
                : `No matching ${plural}`}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  change({
                    ...emptySearch,
                    category: undefined,
                    favoritesOnly: false,
                  });
                  input.current?.focus();
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
