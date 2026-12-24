import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@spark/registry/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@spark/registry/popover';
import {
  Amphora,
  Cylinder,
  Gem,
  Layers,
  ListFilter,
  Shirt,
  TreePine,
  X,
} from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

import { materials, type Material } from './materials';

const categories = [
  { key: 'all', name: 'All materials', icon: Layers },
  { key: 'Metal', name: 'Metal', icon: Cylinder },
  { key: 'Stone', name: 'Stone', icon: Gem },
  { key: 'Ceramic', name: 'Ceramic', icon: Amphora },
  { key: 'Wood', name: 'Wood', icon: TreePine },
  { key: 'Fabric', name: 'Fabric', icon: Shirt },
];
const tags = [...new Set(materials.flatMap((item) => item.tags))].toSorted();

export interface Search {
  category: string;
  tags: string[];
  query: string;
}

export const emptySearch: Search = { category: 'all', tags: [], query: '' };

export function activeFilters(filters: Search) {
  return filters.category === 'all'
    ? filters.tags
    : [filters.category, ...filters.tags];
}

export function toggleTag(filters: Search, tag: string) {
  return {
    ...filters,
    tags: filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag],
  };
}

export function matches(item: Material, filters: Search) {
  if (filters.category !== 'all' && item.family !== filters.category) {
    return false;
  }
  if (!filters.tags.every((tag) => item.tags.includes(tag))) {
    return false;
  }
  const haystack = [item.name, item.family, ...item.tags]
    .join(' ')
    .toLowerCase();
  return filters.query
    .toLowerCase()
    .trim()
    .split(/\s+/u)
    .every((term) =>
      term.startsWith('#')
        ? item.tags.some((tag) => tag.toLowerCase().includes(term.slice(1)))
        : haystack.includes(term)
    );
}

interface FilterProps {
  filters: Search;
  onChange: (value: Search) => void;
}

export function MaterialFilters({ filters, onChange }: FilterProps) {
  return (
    <div className="min-w-0 space-y-5">
      <section className="space-y-3">
        <h2 className="text-foreground text-sm font-semibold">Categories</h2>
        <ToggleGroup
          orientation="vertical"
          aria-label="Material categories"
          className="-mx-2 w-[calc(100%+1rem)]"
          value={[filters.category]}
          onValueChange={([category]) => {
            if (category) {
              onChange({ ...filters, category });
            }
          }}
          spacing={0.5}
        >
          {categories.map(({ key, name, icon: Icon }) => {
            const count = materials.filter((item) =>
              matches(item, { ...filters, category: key })
            ).length;
            return (
              <ToggleGroupItem
                key={key}
                value={key}
                aria-label={name}
                aria-description={`${count} ${count === 1 ? 'material' : 'materials'}`}
                disabled={!count && key !== 'all' && key !== filters.category}
                className="text-muted-foreground aria-pressed:text-foreground min-h-9 justify-start gap-2.5 rounded-md px-2 font-normal aria-pressed:font-medium"
              >
                <Icon aria-hidden="true" className="size-4" />
                {name}
                <span className="text-muted-foreground ms-auto text-xs tabular-nums">
                  {count}
                </span>
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      </section>
      <section className="space-y-3 border-t pt-5">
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
          aria-label="Material tags"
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
                  !active && !materials.some((item) => matches(item, next))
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
    </div>
  );
}

const compact = globalThis.matchMedia?.('(width < 48rem)');

function subscribe(listener: () => void) {
  compact?.addEventListener('change', listener);
  return () => compact?.removeEventListener('change', listener);
}

interface MenuProps extends FilterProps {
  count: number;
  full: boolean;
}

export function FilterMenu(props: MenuProps) {
  const sheet = useSyncExternalStore(
    subscribe,
    () => compact?.matches ?? false,
    () => true
  );
  if (props.full && !sheet) {
    return null;
  }
  return (
    <FilterOverlay {...props} sheet={sheet} key={sheet ? 'sheet' : 'popover'} />
  );
}

function FilterOverlay({
  filters,
  onChange,
  count,
  full,
  sheet,
}: MenuProps & { sheet: boolean }) {
  const [open, setOpen] = useState(false);
  const active = activeFilters(filters).length > 0;
  const trigger = (
    <Button
      type="button"
      variant={active ? 'secondary' : 'outline'}
      size="icon"
      aria-label="Filter materials"
      title="Filter materials"
      className={cn(!active && 'text-muted-foreground', full && 'md:hidden')}
    />
  );
  const content = (
    <>
      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
        <MaterialFilters filters={filters} onChange={onChange} />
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
          Show {count} {count === 1 ? 'material' : 'materials'}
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
        <DialogContent className="studio-theme text-foreground flex max-h-[min(92dvh,42rem)] max-w-full flex-col gap-0 overflow-hidden p-0 max-sm:top-auto max-sm:bottom-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[env(safe-area-inset-bottom)]">
          <DialogTitle className="shrink-0 border-b px-5 py-5 text-base font-semibold">
            Filter materials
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
        aria-label="Filter materials"
        align="end"
        className="studio-theme text-foreground max-h-[min(36rem,var(--available-height))] w-[min(19rem,calc(100vw-1.5rem))] gap-0 overflow-hidden rounded-xl p-0"
      >
        <PopoverTitle className="sr-only">Filter materials</PopoverTitle>
        {content}
      </PopoverContent>
    </Popover>
  );
}

export function AppliedFilters({ filters, onChange }: FilterProps) {
  const active = activeFilters(filters);
  if (!active.length) {
    return null;
  }
  return (
    <div
      role="group"
      aria-label="Active filters"
      className="flex flex-wrap items-center gap-1.5"
    >
      {active.map((token) => (
        <Button
          type="button"
          size="xs"
          variant="secondary"
          key={token}
          aria-label={`Remove ${token} filter`}
          className="h-6.5 gap-1 rounded-full ps-2.5 pe-1.5 text-xs font-normal pointer-coarse:h-8"
          onClick={() =>
            onChange(
              token === filters.category
                ? { ...filters, category: 'all' }
                : toggleTag(filters, token)
            )
          }
        >
          {token}
          <X className="text-muted-foreground" />
        </Button>
      ))}
      {active.length > 1 && (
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
