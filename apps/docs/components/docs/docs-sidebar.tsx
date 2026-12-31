'use client';

import {
  componentGroups,
  docsNavigation,
  matchesSearch,
} from '@spark/content/catalog';
import { Input } from '@spark/registry/input';
import { ChevronDown, PanelLeft, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

const groups = [
  { title: 'Getting started', links: docsNavigation },
  ...componentGroups.map(({ title, items }) => ({
    title,
    links: items.map((item) => ({
      title: item.title,
      href: `/components/${item.slug}`,
    })),
  })),
];

function GuideNavigation({ path }: { path: string }) {
  const [query, setQuery] = useState('');
  const list = useRef<HTMLDivElement>(null);

  const results = groups
    .map((group) => ({
      title: group.title,
      links: group.links.filter((item) =>
        matchesSearch(query, item.title, group.title)
      ),
    }))
    .filter((group) => group.links.length > 0);

  useEffect(() => {
    const container = list.current;

    if (!container) {
      return;
    }

    // Scroll only the navigation. Page position belongs to the router.
    function revealCurrent() {
      if (!container) {
        return;
      }

      const link = container.querySelector<HTMLElement>(
        '[aria-current="page"]'
      );

      if (!link || query) {
        container.scrollTop = 0;

        return;
      }

      const item = link.getBoundingClientRect();
      const box = container.getBoundingClientRect();

      if (item.top < box.top || item.bottom > box.bottom) {
        const section = link.parentElement?.getBoundingClientRect();

        const top =
          section && item.bottom - section.top < box.height
            ? section.top
            : item.top - item.height;

        container.scrollTop += top - box.top;
      }
    }

    const observer = new ResizeObserver(revealCurrent);
    observer.observe(container);
    revealCurrent();

    return () => observer.disconnect();
  }, [path, query]);

  return (
    <nav
      aria-label="Documentation"
      className="flex max-h-[55dvh] flex-col gap-4 lg:max-h-[calc(100dvh-7.5rem)]"
    >
      <label className="relative block shrink-0">
        <Search className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
        <Input
          type="search"
          value={query}
          aria-label="Search guides"
          placeholder="Search guides"
          autoComplete="off"
          className="ps-9 dark:bg-transparent"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setQuery('');
            }

            if (
              event.key === 'Enter' &&
              !event.nativeEvent.isComposing &&
              query.trim()
            ) {
              list.current?.querySelector('a')?.click();
            }
          }}
        />
      </label>
      <div
        ref={list}
        className="min-h-0 [scrollbar-width:thin] space-y-5 overflow-y-auto overscroll-contain px-1 pb-4"
      >
        {results.map(({ title, links }) => (
          <div key={title}>
            <p className="px-2.5 pb-1.5 text-[0.8125rem] font-medium">
              {title}
            </p>
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                aria-current={path === item.href ? 'page' : undefined}
                className={cn(
                  'text-muted-foreground hover:bg-muted/60 hover:text-foreground block rounded-md px-2.5 py-1.5 text-sm transition',
                  path === item.href && 'bg-muted text-foreground font-medium'
                )}
              >
                {item.title}
              </Link>
            ))}
          </div>
        ))}
        {results.length === 0 && (
          <p className="text-muted-foreground px-2 text-sm" role="status">
            No matching guides
          </p>
        )}
      </div>
    </nav>
  );
}

export function DocsSidebar() {
  const pathname = usePathname();

  return (
    <>
      <details
        key={pathname}
        className="bg-card group rounded-lg border lg:hidden"
      >
        <summary className="flex list-none items-center gap-2 px-3 py-2.5 text-sm font-medium">
          <PanelLeft className="text-muted-foreground size-4" />
          Documentation
          <ChevronDown className="text-muted-foreground ms-auto size-4 transition group-open:rotate-180" />
        </summary>
        <div className="border-t px-3 py-3">
          <GuideNavigation path={pathname} />
        </div>
      </details>
      <aside className="sticky top-24 hidden w-56 shrink-0 self-start pe-4 lg:block">
        <GuideNavigation key={pathname} path={pathname} />
      </aside>
    </>
  );
}
