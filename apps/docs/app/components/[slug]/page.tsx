import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  componentCatalog,
  getComponentBySlug,
} from '@spark/content/components';
import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Installation } from '@/components/docs/installation';
import { FilledSliderPreview } from '@/components/previews/controls';
import { getComponentPreviewBySlug } from '@/lib/component-preview-registry';

interface ComponentPageProps {
  readonly params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ComponentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const component = getComponentBySlug(slug);

  if (!component) {
    return {};
  }

  return {
    alternates: {
      canonical: `/components/${component.slug}`,
    },
    title: component.title,
    description: component.description,
  };
}

export function generateStaticParams() {
  return componentCatalog.map((component) => ({
    slug: component.slug,
  }));
}

export default async function ComponentPage({ params }: ComponentPageProps) {
  const { slug } = await params;
  const component = getComponentBySlug(slug);

  if (!component) {
    notFound();
  }

  const { Preview } = getComponentPreviewBySlug(component.slug);

  // Only read a catalogued filename. Copy the rendered example verbatim,
  // With the internal registry aliases replaced by public imports.
  const source =
    component.usage && !component.usage.code
      ? readFileSync(
          join(
            process.cwd(),
            'components/previews',
            component.categories.includes('studio') ? 'studio' : 'foundation',
            `${component.slug}.tsx`
          ),
          'utf8'
        ).trim()
      : undefined;

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-foreground text-4xl font-semibold tracking-tight">
          {component.title}
        </h1>
        <p className="text-muted-foreground max-w-2xl text-base leading-7">
          {component.description}
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight">Preview</h2>
          {component.categories.includes('studio') && (
            <Link
              href="/editor"
              className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
            >
              Try in the editor <ArrowUpRight className="size-4" />
            </Link>
          )}
        </div>
        <Preview />
      </section>
      {component.slug === 'slider-field' && <FilledSliderPreview />}
      <Installation component={component} source={source} />

      <section className="space-y-4">
        <h2 className="text-foreground text-xl font-semibold tracking-tight">
          Props
        </h2>
        <div className="border-border overflow-x-auto rounded-[10px] border">
          <table className="w-full table-fixed border-collapse text-left text-sm leading-6 wrap-anywhere max-sm:block max-sm:[&_tbody]:block max-sm:[&_td]:block max-sm:[&_td]:px-3 max-sm:[&_td]:py-0 sm:[&_td]:align-top max-sm:[&_tr]:block max-sm:[&_tr]:py-3">
            <caption className="sr-only">{component.title} properties</caption>
            <thead className="bg-muted/60 max-sm:sr-only">
              <tr>
                <th className="text-foreground w-[25%] px-3 py-2.5 font-medium">
                  Prop
                </th>
                <th className="text-foreground w-[28%] px-3 py-2.5 font-medium">
                  Type
                </th>
                <th className="text-foreground px-3 py-2.5 font-medium">
                  Description
                </th>
              </tr>
            </thead>
            <tbody>
              {component.props.map((prop) => (
                <tr key={prop.name} className="border-border border-t">
                  <td className="text-foreground px-3 py-2.5 font-mono text-[0.8125rem]">
                    {prop.name}
                  </td>
                  <td className="text-muted-foreground px-3 py-2.5 font-mono text-[0.8125rem]">
                    {prop.type}
                  </td>
                  <td className="text-muted-foreground px-3 py-2.5">
                    {prop.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
