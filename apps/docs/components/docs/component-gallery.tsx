'use client';

import {
  componentGroups,
  matchesSearch,
  primitiveGroup,
} from '@spark/content/catalog';
import { FlowBackground } from '@spark/registry/flow-background';
import { Input } from '@spark/registry/input';
import { PixelLoader } from '@spark/registry/pixel-loader';
import { SurgeLogo } from '@spark/registry/surge-logo';
import { SurgeMenu } from '@spark/registry/surge-menu';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Braces,
  ChevronDown,
  Layers3,
  LayoutGrid,
  Search,
  'Shapes' as PrimitivesIcon,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { ControlPreview, isControlName } from '@/components/previews/controls';
import {
  FoundationPreview,
  isFoundationName,
} from '@/components/previews/foundation';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function Sample({ slug }: { slug: string }) {
  switch (slug) {
    case 'surge-logo': {
      return <SurgeLogo />;
    }

    case 'surge-menu': {
      return (
        <div className="flex items-center gap-6">
          <SurgeMenu current="spark" label="Surge projects, grid" />
          <SurgeMenu
            trigger="wordmark"
            current="spark"
            label="Surge projects, wordmark"
          />
        </div>
      );
    }

    case 'pixel-loader': {
      return (
        <div className="flex items-center gap-8">
          <PixelLoader variant="wave" size={28} />
          <PixelLoader variant="pulse" size={28} />
          <PixelLoader variant="orbit" size={28} />
        </div>
      );
    }

    case 'flow-background': {
      return (
        <FlowBackground className="grid h-60 w-full place-items-center rounded-lg">
          <span className="text-sm text-white">Move your pointer</span>
        </FlowBackground>
      );
    }

    default: {
      if (isControlName(slug)) {
        return <ControlPreview name={slug} />;
      }

      if (isFoundationName(slug)) {
        return <FoundationPreview name={slug} />;
      }

      throw new Error(`Missing component sample for ${slug}`);
    }
  }
}

function SampleFrame({ slug }: { slug: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => !isFoundationName(slug));

  useEffect(() => {
    if (visible || !frame.current) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );

    observer.observe(frame.current);

    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={frame}
      className="bg-card [&>[data-slot=preview-compare]]:bg-muted/40 flex min-h-60 min-w-0 items-center justify-center rounded-lg border [&>[data-preview]]:w-full [&>[data-preview]]:min-w-0 [&>[data-preview]]:border-0 [&>[data-preview]]:p-4 [&>[data-slot=preview-compare]]:h-60 [&>[data-slot=preview-compare]]:w-full [&>[data-slot=preview-compare]]:rounded-lg"
    >
      {visible && <Sample slug={slug} />}
    </div>
  );
}

const icons = {
  all: LayoutGrid,
  studio: SlidersHorizontal,
  primitives: PrimitivesIcon,
  surge: Zap,
  effects: Sparkles,
  utilities: Wrench,
};

function hasCategoryIcon(id: string): id is keyof typeof icons {
  return Object.hasOwn(icons, id);
}

const all = {
  id: 'all',
  title: 'All components',
  items: componentGroups.flatMap((group) => group.items),
} as const;

const categories = [
  all,
  componentGroups[0],
  primitiveGroup,
  ...componentGroups.slice(1),
];

type Category = (typeof categories)[number];

export function ComponentGallery() {
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string>(all.id);
  const category = categories.find((group) => group.id === activeId) ?? all;
  const [expanded, setExpanded] = useState(false);
  const disclosure = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const restore = () => {
      const params = new URLSearchParams(globalThis.location.search);
      setActiveId(params.get('category') ?? all.id);
      setQuery(params.get('q') ?? '');
    };

    restore();
    globalThis.addEventListener('popstate', restore);

    return () => globalThis.removeEventListener('popstate', restore);
  }, []);

  function update(next: Category, search: string) {
    setActiveId(next.id);
    setQuery(search);
    const url = new URL(globalThis.location.href);

    if (next === all) {
      url.searchParams.delete('category');
    } else {
      url.searchParams.set('category', next.id);
    }

    if (search) {
      url.searchParams.set('q', search);
    } else {
      url.searchParams.delete('q');
    }

    globalThis.history.replaceState(null, '', url);
    globalThis.scrollTo({ top: 0, behavior: 'instant' });
  }

  const filtered = categories.map((group) => ({
    group,
    items: group.items.filter((item) =>
      matchesSearch(
        query,
        item.title,
        item.slug,
        item.description,
        ...item.categories
      )
    ),
  }));

  const results = filtered.find(
    (entry) => entry.group.id === category.id
  )!.items;

  return (
    <div className="mx-auto grid w-full max-w-[1360px] grid-cols-[minmax(0,1fr)] gap-7 px-4 py-6 sm:px-7 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10 lg:py-10 xl:gap-12">
      <aside
        aria-label="Component filters"
        className="self-start lg:sticky lg:top-25 lg:max-h-[calc(100dvh-8rem)] lg:[scrollbar-width:thin] lg:overflow-y-auto"
      >
        <div className="flex items-center gap-2">
          <label className="relative flex min-w-0 flex-1 items-center">
            <Search className="text-muted-foreground pointer-events-none absolute start-3 size-4" />
            <Input
              type="search"
              aria-label="Search components"
              name="components"
              value={query}
              placeholder="Search"
              onChange={(event) => update(category, event.target.value)}
              className="h-10 ps-9 lg:h-9 dark:bg-transparent"
            />
          </label>
          <Button
            ref={disclosure}
            type="button"
            variant="outline"
            aria-label="Categories"
            className="h-10 px-3 lg:hidden"
            aria-controls="catalog-categories"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <Layers3 />
            <span className="max-[370px]:sr-only">Categories</span>
            <ChevronDown className={cn('size-3.5', expanded && 'rotate-180')} />
          </Button>
        </div>
        <div
          id="catalog-categories"
          className={cn(
            'mt-4 space-y-5 max-lg:max-h-[60dvh] max-lg:overflow-y-auto lg:mt-7',
            !expanded && 'max-lg:hidden'
          )}
        >
          <div
            role="group"
            aria-label="Component category"
            className="space-y-1"
          >
            <p className="mb-2 px-2.5 text-sm font-medium max-lg:hidden">
              Categories
            </p>
            {filtered.map(({ group, items }) => {
              const Icon = hasCategoryIcon(group.id) ? icons[group.id] : null;

              return (
                <Button
                  key={group.id}
                  type="button"
                  variant={category === group ? 'secondary' : 'ghost'}
                  aria-pressed={category === group}
                  className={cn(
                    'text-muted-foreground h-9 w-full justify-start gap-2.5 font-normal has-[>svg]:px-2.5',
                    !Icon && 'h-8 ps-9',
                    category === group && 'text-foreground font-medium'
                  )}
                  onClick={() => {
                    update(group, query);

                    if (expanded) {
                      setExpanded(false);
                      disclosure.current?.focus();
                    }
                  }}
                >
                  {Icon && <Icon />}
                  {group.title}
                  <span
                    className="text-muted-foreground ms-auto text-xs tabular-nums"
                    aria-hidden="true"
                  >
                    {items.length}
                  </span>
                </Button>
              );
            })}
          </div>
          <nav
            aria-label="Library resources"
            className="grid gap-1 border-t pt-5"
          >
            <Link
              className="text-muted-foreground hover:text-foreground hover:bg-muted/60 flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm"
              href="/docs"
            >
              <BookOpen className="size-4" />
              Getting started
            </Link>
            <a
              className="text-muted-foreground hover:text-foreground hover:bg-muted/60 flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm"
              href="/r/registry.json"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Braces className="size-4" />
              Registry JSON
              <ArrowUpRight className="ms-auto size-3.5" />
            </a>
          </nav>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {category === all ? 'Components' : category.title}
            </h1>
            <p className="text-muted-foreground text-sm text-pretty">
              Open a guide for examples, props and both installation options.
            </p>
          </div>
          <Link
            href="/editor"
            prefetch={false}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <Box />
            Open editor
          </Link>
        </div>
        <p role="status" className="sr-only">
          {results.length} components
        </p>
        <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((item) => (
            <section
              key={item.slug}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[1fr_auto]"
            >
              <SampleFrame slug={item.slug} />
              <h2>
                <Link
                  prefetch={false}
                  href={`/components/${item.slug}`}
                  className="group flex items-center justify-between gap-3 px-0.5 pt-3 text-sm font-medium underline-offset-4 hover:underline"
                >
                  {item.title}
                  <ArrowUpRight className="text-muted-foreground group-hover:text-foreground size-4" />
                </Link>
              </h2>
            </section>
          ))}
        </div>
        {!results.length && (
          <div className="grid justify-items-center gap-4 py-20">
            <p className="text-muted-foreground">No matching components</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                update(all, '');
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
