import { primitiveGroup } from '@spark/content/catalog';
import { getComponentBySlug } from '@spark/content/components';
import { shadcnInitCommands } from '@spark/content/docs';
import { ArrowRight, Box } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { Installation } from '@/components/docs/installation';
import { PackageManagerCommand } from '@/components/docs/package-manager-command';
import { ThemeExample } from '@/components/docs/theme-example';
import { buttonVariants } from '@/components/ui/button';

export const metadata: Metadata = {
  alternates: { canonical: '/docs' },
  title: 'Overview',
};

export default function DocsPage() {
  const field = getComponentBySlug('slider-field')!;

  return (
    <div className="max-w-3xl space-y-10">
      <section className="space-y-4">
        <h1 className="text-4xl font-semibold tracking-tight">
          Getting started
        </h1>
        <p className="text-muted-foreground text-base leading-7">
          Spark builds on shadcn/ui’s Vega style with Base UI, React and
          Tailwind CSS v4. Choose from{' '}
          <Link
            href="/components?category=primitives"
            className="text-foreground underline underline-offset-4"
          >
            {primitiveGroup.items.length} UI primitives
          </Link>{' '}
          and specialised controls for Surge Studio’s creative tools.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/components" className={buttonVariants()}>
            Browse components
            <ArrowRight />
          </Link>
          <Link
            href="/editor"
            className={buttonVariants({ variant: 'outline' })}
          >
            <Box />
            Open editor
          </Link>
        </div>
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">
          Set up your project
        </h2>
        <p className="text-muted-foreground text-sm leading-6">
          Start with React 19 and Tailwind CSS v4. Use the following command to
          set up Base UI and Vega in a new project. If you already use
          shadcn/ui, keep your theme and aliases.
        </p>
        <PackageManagerCommand commands={shadcnInitCommands} />
        <p className="text-muted-foreground text-sm leading-6">
          Choose the npm package for shared upgrades. Choose the shadcn CLI to
          edit a component in your own codebase. Both use the same source and
          inherit your project’s theme.
        </p>
      </section>
      <Installation component={field} />
      <section id="theming" className="scroll-mt-24 space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Theme a tool</h2>
        <p className="text-muted-foreground text-sm leading-6">
          Both installs use your shadcn CSS variables. Change Primary to preview
          a custom accent, then copy the CSS. Apply the
          <span className="text-foreground font-mono"> my-tool dark </span>
          classes to your workspace to keep the rest of the page unchanged.
        </p>
        <ThemeExample />
        <p className="text-muted-foreground text-sm leading-6">
          Use <span className="font-mono">:root</span> and{' '}
          <span className="font-mono">.dark</span> for app-wide colours. For a
          scoped theme, apply the same classes to panels that open outside the
          workspace, such as menus and popovers.
        </p>
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">
          Connect a preview
        </h2>
        <p className="text-muted-foreground text-sm leading-6">
          Connect{' '}
          <Link
            className="text-foreground underline underline-offset-4"
            href="/components/slider-field"
          >
            Slider Field
          </Link>{' '}
          or{' '}
          <Link
            className="text-foreground underline underline-offset-4"
            href="/components/color-field"
          >
            Color Field
          </Link>{' '}
          to a live preview with{' '}
          <span className="font-mono">onValueChange</span>. Use{' '}
          <span className="font-mono">onValueCommit</span> for one history entry
          per drag. Keep the renderer, undo history and project data in your
          app. See the{' '}
          <Link
            className="text-foreground underline underline-offset-4"
            href="/editor"
          >
            material editor
          </Link>{' '}
          for a working example.
        </p>
      </section>
    </div>
  );
}
