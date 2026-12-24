import { heroContent } from '@spark/content/docs';
import { FlowBackground } from '@spark/registry/flow-background';
import { ArrowRight, Box } from 'lucide-react';
import Link from 'next/link';
import type { FC } from 'react';

import { buttonVariants } from '@/components/ui/button';

export const Hero: FC = () => (
  <section>
    <FlowBackground
      className="grid min-h-[calc(100svh-3.75rem)] touch-pan-y place-items-center px-4 py-24 sm:px-6 sm:py-28"
      backgroundClassName="invert dark:invert-0"
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <h1 className="text-foreground text-5xl font-semibold tracking-[-0.055em] text-balance sm:text-6xl lg:text-7xl">
          {heroContent.title}
        </h1>
        <p className="text-foreground/80 mt-5 max-w-[35rem] text-base leading-relaxed text-pretty sm:text-lg">
          {heroContent.description}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <Link href="/components" className={buttonVariants({ size: 'lg' })}>
            Browse components
            <ArrowRight />
          </Link>
          <Link
            href="/editor"
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            <Box />
            Open editor
          </Link>
        </div>
        <Link
          href="/docs"
          className="text-foreground/80 hover:text-foreground mt-6 text-sm underline-offset-4 hover:underline"
        >
          Open docs
        </Link>
      </div>
    </FlowBackground>
  </section>
);
