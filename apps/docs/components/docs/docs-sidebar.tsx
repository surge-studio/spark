'use client';

import { componentGroups, docsNavigation } from '@spark/content/components';
import { ChevronDown, PanelLeft } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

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

export function DocsSidebar() {
  const pathname = usePathname();
  const nav = (
    <nav aria-label="Documentation" className="space-y-6">
      {groups.map(({ title, links }) => (
        <div key={title}>
          <p className="px-2.5 pb-1.5 text-[0.8125rem] font-medium">{title}</p>
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? 'page' : undefined}
              className={cn(
                'text-muted-foreground hover:bg-muted/60 hover:text-foreground block rounded-md px-2.5 py-1.5 text-sm transition',
                pathname === item.href && 'bg-muted text-foreground font-medium'
              )}
            >
              {item.title}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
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
        <div className="max-h-[55dvh] overflow-auto border-t px-3 py-3">
          {nav}
        </div>
      </details>
      <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] w-56 shrink-0 [scrollbar-width:thin] self-start overflow-y-auto pe-4 pb-10 lg:block">
        {nav}
      </aside>
    </>
  );
}
