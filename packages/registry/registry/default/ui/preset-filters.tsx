'use client';

import { Layers, ListFilter, X } from 'lucide-react';
import { useState, useSyncExternalStore, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { Button } from './button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from './dialog';
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from './popover';
import type { PresetOption } from './preset-picker';
import { ToggleGroup, ToggleGroupItem } from './toggle-group';

export interface BrowserPreset extends PresetOption {
  category?: string;
  tags?: readonly string[];
  keywords?: readonly string[];
}

export interface PresetFilters {
  category?: string;
  tags: readonly string[];
  query: string;
}

export const emptySearch: PresetFilters = {
  category: undefined,
  tags: [],
  query: '',
};

export function toggleTag(filters: PresetFilters, tag: string) {
  return {
    ...filters,
    tags: filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag],
  };
}

export function matches(item: BrowserPreset, filters: PresetFilters) {
  if (filters.category && item.category !== filters.category) {
    return false;
  }

  const tags = item.tags ?? [];

  if (!filters.tags.every((tag) => tags.includes(tag))) {
    return false;
  }

  const haystack = [
    item.label,
    item.category,
    ...tags,
    ...(item.keywords ?? []),
  ]
    .join(' ')
    .toLowerCase();

  return filters.query
    .toLowerCase()
    .trim()
    .split(/\s+/u)
    .every((term) =>
      term.startsWith('#')
        ? tags.some((tag) => tag.toLowerCase().includes(term.slice(1)))
        : haystack.includes(term)
    );
}

interface FilterProps {
  filters: PresetFilters;
  onChange: (value: PresetFilters) => void;
}

interface CatalogProps extends FilterProps {
  categories: string[];
  tags: string[];
  options: readonly BrowserPreset[];
  categoryIcons?: Record<string, ReactNode>;
  singular: string;
  plural: string;
}

export function BrowserFilters({
  filters,
  onChange,
  categories,
  tags,
  options,
  categoryIcons,
  singular,
  plural,
}: CatalogProps) {
  return (
    <div className="min-w-0 space-y-5">
      {categories.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-foreground text-sm font-semibold">Categories</h2>
          <ToggleGroup
            orientation="vertical"
            aria-label={`${singular} categories`}
            className="-mx-2 w-[calc(100%+1rem)]"
            value={[filters.category ? `category-${filters.category}` : 'all']}
            onValueChange={([category]) => {
              if (category !== undefined) {
                onChange({
                  ...filters,
                  category:
                    category === 'all'
                      ? undefined
                      : category.slice('category-'.length),
                });
              }
            }}
            spacing={0.5}
          >
            {['', ...categories].map((category) => {
              const name = category || `All ${plural}`;

              const count = options.filter((item) =>
                matches(item, { ...filters, category })
              ).length;

              return (
                <ToggleGroupItem
                  key={category}
                  value={category ? `category-${category}` : 'all'}
                  aria-label={name}
                  aria-description={`${count} ${count === 1 ? singular : plural}`}
                  disabled={
                    !count && Boolean(category) && category !== filters.category
                  }
                  className="text-muted-foreground aria-pressed:text-foreground min-h-9 justify-start gap-2.5 rounded-md px-2 font-normal aria-pressed:font-medium [&_svg]:size-4"
                >
                  {category ? (
                    categoryIcons?.[category]
                  ) : (
                    <Layers aria-hidden="true" />
                  )}
                  <span className="truncate">{name}</span>
                  <span className="text-muted-foreground ms-auto text-xs tabular-nums">
                    {count}
                  </span>
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>
        </section>
      )}
      {tags.length > 0 && (
        <section
          className={cn('space-y-3', categories.length && 'border-t pt-5')}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-foreground text-sm font-semibold">Tags</h2>
            {filters.tags.length > 0 && (
              <button
                type="button"
                aria-label="Clear tags"
                onClick={() => onChange({ ...filters, tags: [] })}
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                Clear
              </button>
            )}
          </div>
          <div
            role="group"
            aria-label={`${singular} tags`}
            className="flex flex-wrap gap-1.5"
          >
            {tags.map((tag) => {
              const active = filters.tags.includes(tag);
              const next = toggleTag(filters, tag);

              return (
                <Button
                  type="button"
                  key={tag}
                  aria-pressed={active}
                  disabled={
                    !active && !options.some((item) => matches(item, next))
                  }
                  onClick={() => onChange(next)}
                  variant={active ? 'default' : 'outline'}
                  size="sm"
                  className={cn(
                    'h-7 rounded-full px-2.5 text-xs font-normal shadow-none pointer-coarse:h-8',
                    !active &&
                      'text-foreground/80 dark:hover:bg-muted dark:bg-transparent'
                  )}
                >
                  {tag}
                </Button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

const compact = globalThis.matchMedia?.('(width < 48rem)');

function subscribe(listener: () => void) {
  compact?.addEventListener('change', listener);

  return () => compact?.removeEventListener('change', listener);
}

interface MenuProps extends CatalogProps {
  count: number;
}

export function FilterMenu(props: MenuProps) {
  const sheet = useSyncExternalStore(
    subscribe,
    () => compact?.matches ?? false,
    () => true
  );

  return (
    <FilterOverlay {...props} sheet={sheet} key={sheet ? 'sheet' : 'popover'} />
  );
}

function FilterOverlay({
  filters,
  onChange,
  count,
  singular,
  plural,
  categories,
  tags,
  options,
  categoryIcons,
  sheet,
}: MenuProps & { sheet: boolean }) {
  const [open, setOpen] = useState(false);
  const active = Boolean(filters.category || filters.tags.length);

  const trigger = (
    <Button
      type="button"
      variant={active ? 'secondary' : 'outline'}
      size="icon"
      aria-label={`Filter ${plural}`}
      title={`Filter ${plural}`}
      className={cn(!active && 'text-muted-foreground')}
    />
  );

  const content = (
    <>
      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
        <BrowserFilters
          {...{
            filters,
            onChange,
            singular,
            plural,
            categories,
            tags,
            options,
            categoryIcons,
          }}
        />
      </div>
      <div className="flex shrink-0 items-center justify-between gap-2 border-t p-3">
        <Button
          variant="ghost"
          size={sheet ? 'default' : 'sm'}
          disabled={!active}
          onClick={() => onChange({ ...emptySearch, query: filters.query })}
        >
          Reset
        </Button>
        <Button size={sheet ? 'default' : 'sm'} onClick={() => setOpen(false)}>
          Show {count} {count === 1 ? singular : plural}
        </Button>
      </div>
    </>
  );

  if (sheet) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={trigger}>
          <ListFilter />
        </DialogTrigger>
        <DialogContent className="text-foreground flex max-h-[min(92dvh,42rem)] max-w-full flex-col gap-0 overflow-hidden p-0 max-sm:top-auto max-sm:bottom-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[env(safe-area-inset-bottom)]">
          <DialogTitle className="shrink-0 border-b px-5 py-5 text-base font-semibold">
            Filter {plural}
          </DialogTitle>
          {content}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={trigger}>
        <ListFilter />
      </PopoverTrigger>
      <PopoverContent
        aria-label={`Filter ${plural}`}
        align="end"
        className="text-foreground max-h-[min(36rem,var(--available-height))] w-[min(19rem,calc(100vw-1.5rem))] gap-0 overflow-hidden rounded-xl p-0"
      >
        <PopoverTitle className="sr-only">Filter {plural}</PopoverTitle>
        {content}
      </PopoverContent>
    </Popover>
  );
}

export function AppliedFilters({ filters, onChange }: FilterProps) {
  const tokens = [
    ...(filters.category ? [{ label: filters.category, category: true }] : []),
    ...filters.tags.map((label) => ({ label, category: false })),
  ];

  if (!tokens.length) {
    return null;
  }

  return (
    <div
      role="group"
      aria-label="Active filters"
      className="flex flex-wrap items-center gap-1.5"
    >
      {tokens.map(({ label, category }) => (
        <Button
          type="button"
          size="xs"
          variant="secondary"
          key={`${category}-${label}`}
          aria-label={`Remove ${label} filter`}
          className="h-6.5 max-w-full gap-1 rounded-full ps-2.5 pe-1.5 text-xs font-normal pointer-coarse:h-8"
          onClick={() =>
            onChange(
              category
                ? { ...filters, category: undefined }
                : toggleTag(filters, label)
            )
          }
        >
          <span className="truncate">{label}</span>
          <X className="text-muted-foreground" />
        </Button>
      ))}
      {tokens.length > 1 && (
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground px-1 py-1 text-xs"
          onClick={() => onChange(emptySearch)}
        >
          Clear all
        </button>
      )}
    </div>
  );
}
