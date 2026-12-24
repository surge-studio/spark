import { Input } from '@spark/registry/input';
import { PresetPicker } from '@spark/registry/preset-picker';
import { ArrowUpRight, Grid2x2, List, Search, SearchX, X } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

import { identical } from './history';
import {
  AppliedFilters,
  emptySearch,
  FilterMenu,
  matches,
  MaterialFilters,
} from './material-filters';
import { materials, type Material, type Finish } from './materials';
import { scheduleThumbnail } from './render';

export const Swatch = memo(
  ({
    material,
    finish,
    className,
    size = 192,
  }: {
    material: Material;
    finish?: Finish;
    className?: string;
    size?: number;
  }) => {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
      const el = ref.current;
      if (!el) {
        return;
      }
      return scheduleThumbnail(el, material, finish);
    }, [material, finish, size]);
    return (
      <canvas
        ref={ref}
        aria-hidden="true"
        width={size}
        height={size}
        className={cn('aspect-square shrink-0', className)}
      />
    );
  }
);

type Layout = 'grid' | 'list';

export function LayoutSwitch({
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

interface LibraryProps {
  selected?: Material;
  full: boolean;
  getFinish: (id: string) => Finish;
  onSelect: (material: Material) => void;
  onBrowse: () => void;
  className?: string;
}

export function Library({
  selected,
  full,
  getFinish,
  onSelect,
  onBrowse,
  className,
}: LibraryProps) {
  const [layout, setLayout] = useState<Layout>('grid');
  const [filters, setFilters] = useState(emptySearch);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const grid = layout === 'grid';
  const filtered = materials.filter((item) => matches(item, filters));
  const controls = { filters, onChange: setFilters };
  const select = (id: string) => {
    const found = materials.find((item) => item.id === id);
    if (found) {
      onSelect(found);
    }
  };
  useEffect(() => {
    const area = results.current;
    if (area) {
      area.scrollTop = 0;
    }
  }, [filters, layout]);
  useEffect(() => {
    const area = results.current;
    const current = area?.querySelector(
      '[aria-current="true"],[aria-checked="true"]'
    );
    if (current) {
      current.scrollIntoView({ block: 'nearest' });
    }
  }, [full, layout, className]);
  const layoutSwitch = <LayoutSwitch layout={layout} onChange={setLayout} />;
  const search = (
    <div
      className={cn(
        'flex min-w-0 items-center gap-2',
        full && 'w-full lg:max-w-sm'
      )}
    >
      <div className="relative flex min-w-0 flex-1 items-center">
        <Search
          aria-hidden="true"
          className="text-muted-foreground pointer-events-none absolute start-2.5 size-4"
        />
        <Input
          ref={input}
          value={filters.query}
          onChange={(event) =>
            setFilters({ ...filters, query: event.target.value })
          }
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) {
              return;
            }
            if (event.key === 'Enter' && filtered.length === 1) {
              event.preventDefault();
              onSelect(filtered[0]);
            }
            if (event.key === 'Escape' && filters.query) {
              event.preventDefault();
              setFilters({ ...filters, query: '' });
            }
          }}
          type="search"
          name="search-materials"
          aria-label="Search materials"
          placeholder={full ? 'Search names or #tags' : 'Search'}
          autoComplete="off"
          className="bg-muted/40 dark:bg-muted/40 ps-8 pe-7 shadow-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {filters.query && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Clear search"
            className="text-muted-foreground absolute end-1.5"
            onClick={() => {
              setFilters({ ...filters, query: '' });
              input.current?.focus();
            }}
          >
            <X />
          </Button>
        )}
      </div>
      <FilterMenu {...controls} count={filtered.length} full={full} />
    </div>
  );
  const options = filtered.map((item) => {
    const finish = getFinish(item.id);
    const edited = !identical(finish, item.finish);
    return {
      value: item.id,
      label: item.name,
      description: full ? (
        <>
          <span>
            {item.family}
            {edited && <span className="sr-only"> · Edited</span>}
          </span>
          {!grid && <span className="truncate">{item.tags.join(' · ')}</span>}
        </>
      ) : undefined,
      preview: (
        <>
          <Swatch
            material={item}
            finish={finish}
            size={full && grid ? 352 : 192}
            className={cn(
              'relative size-full object-contain motion-safe:transition-transform motion-safe:group-hover:scale-105',
              grid && 'size-[75%]'
            )}
          />
          {edited && (
            <span
              title="Edited"
              className={cn(
                'bg-foreground ring-background/60 absolute rounded-full ring-2',
                full && grid
                  ? 'start-3 bottom-3 size-1.5'
                  : 'start-1.5 bottom-1.5 size-1'
              )}
            />
          )}
        </>
      ),
    };
  });
  const Root = full ? 'section' : 'aside';
  return (
    <Root
      aria-label="Material library"
      className={cn(
        'min-h-0 min-w-0',
        full ? 'flex h-full' : 'library flex flex-col border-r',
        className
      )}
    >
      {full && (
        <aside
          aria-label="Filter materials"
          className="bg-card w-60 shrink-0 overflow-y-auto border-r px-6 py-7 max-md:hidden xl:w-64"
        >
          <MaterialFilters {...controls} />
        </aside>
      )}
      <div className="library-body flex min-h-0 min-w-0 flex-1 flex-col">
        <div
          className={cn(
            'flex flex-col',
            full
              ? 'gap-3 px-4 py-5 sm:gap-4 sm:px-7 sm:py-6 xl:px-9 xl:py-7'
              : 'gap-3 p-4'
          )}
        >
          {full ? (
            <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 lg:grid-cols-[1fr_minmax(14rem,23rem)_auto]">
              <h1
                id="presets-title"
                tabIndex={-1}
                className="text-2xl font-semibold tracking-tight outline-none lg:text-[1.75rem]"
              >
                Material presets
              </h1>
              <div className="col-span-full lg:col-span-1">{search}</div>
              <div className="max-lg:col-start-2 max-lg:row-start-1">
                {layoutSwitch}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-1">
                <h2>
                  <Button
                    id="browse-presets"
                    type="button"
                    onClick={onBrowse}
                    variant="ghost"
                    size="sm"
                    className="-ms-2 gap-1.5 px-2 font-semibold"
                  >
                    Browse presets
                    <ArrowUpRight className="text-muted-foreground size-3.5" />
                  </Button>
                </h2>
                {layoutSwitch}
              </div>
              {search}
            </>
          )}
          <AppliedFilters {...controls} />
        </div>
        <div
          ref={results}
          className={cn(
            'library-results min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-0.5 pb-5',
            full && 'sm:px-7 sm:pb-8 xl:px-9'
          )}
        >
          <span className="sr-only" role="status">
            {filtered.length} {filtered.length === 1 ? 'material' : 'materials'}
          </span>
          {filtered.length ? (
            <PresetPicker
              label="Material presets"
              layout={layout}
              value={selected?.id}
              className={cn(
                full && 'preset-browser',
                grid &&
                  (full
                    ? 'grid-cols-2 gap-x-3 gap-y-5 min-[1900px]:grid-cols-5 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-6 xl:grid-cols-4 2xl:gap-x-6'
                    : 'grid-cols-[repeat(auto-fill,minmax(min(5.75rem,100%),1fr))]')
              )}
              {...(full ? { onActivate: select } : { onValueChange: select })}
              options={options}
            />
          ) : (
            <div className="text-muted-foreground flex flex-col items-center gap-3 py-7 text-sm">
              <SearchX aria-hidden="true" className="size-5" />
              No matching materials
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setFilters(emptySearch);
                  input.current?.focus();
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </Root>
  );
}
