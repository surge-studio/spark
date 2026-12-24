import type { ReactNode } from 'react';

import { SiteFrame } from '@/components/navigation/site-frame';

import { DocsSidebar } from './docs-sidebar';

export function DocsShell({ children }: { readonly children: ReactNode }) {
  return (
    <SiteFrame>
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-7 px-4 py-6 sm:px-7 lg:flex-row lg:gap-12 lg:py-10 xl:gap-20">
        <DocsSidebar />
        <div className="min-w-0 flex-1 lg:max-w-4xl">{children}</div>
      </div>
    </SiteFrame>
  );
}
