import type { ReactNode } from 'react';

import { Footer } from './footer';
import { SiteHeader } from './site-header';

export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background text-foreground flex min-h-dvh flex-col transition-colors">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
