'use client';

import { MenuIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { SparkBrand } from '@/components/navigation/spark-brand';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';

const links = [
  {
    href: '/docs',
    label: 'Docs',
  },
  {
    href: '/components',
    label: 'Components',
  },
  { href: '/editor', label: 'Editor' },
] as const;

const githubHref = 'https://github.com/surge-studio/spark';

function GithubBadge() {
  return (
    <span className="inline-flex h-4 w-4 items-center justify-center">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4 fill-current"
      >
        <title>GitHub</title>
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();

  function current(href: string) {
    if (pathname === href) {
      return 'page';
    }

    return pathname.startsWith(`${href}/`) ? 'location' : undefined;
  }

  return (
    <header className="border-border bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-15 w-full max-w-[1360px] items-center justify-between gap-2 px-4 sm:gap-6 sm:px-7">
        <div className="flex items-center gap-8">
          <SparkBrand />
          <nav
            className="text-muted-foreground hidden items-center gap-5 text-sm md:flex"
            aria-label="Primary navigation"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={link.href === '/editor' ? false : undefined}
                aria-current={current(link.href)}
                className="hover:text-foreground aria-[current]:text-foreground transition"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href={githubHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center justify-center transition hover:opacity-85 md:inline-flex"
            aria-label="GitHub"
          >
            <GithubBadge />
          </Link>
          <ThemeSwitcher />
          <details key={pathname} className="group relative md:hidden">
            <summary className="border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground flex h-9 list-none items-center justify-center rounded border px-2.5 transition">
              <MenuIcon className="h-4 w-4" />
              <span className="sr-only">Open navigation</span>
            </summary>
            <div className="border-border bg-popover absolute top-full right-0 z-[70] mt-3 w-64 rounded-[10px] border p-1.5 shadow-lg">
              <nav
                className="flex flex-col gap-1"
                aria-label="Mobile navigation"
              >
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch={link.href === '/editor' ? false : undefined}
                    aria-current={current(link.href)}
                    className="text-muted-foreground hover:bg-muted hover:text-foreground aria-[current]:bg-muted aria-[current]:text-foreground block rounded px-2.5 py-1.5 text-sm transition"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex items-center gap-2 rounded px-2.5 py-1.5 text-sm transition"
                >
                  <GithubBadge />
                  <span>GitHub</span>
                </Link>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
