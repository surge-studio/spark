'use client';

import type { ComponentEntry } from '@spark/content/components';
import { getPackageInstallCommands, packageVersion } from '@spark/content/docs';
import { exampleSource, menuLogoExample } from '@spark/content/example-source';
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
} from '@spark/registry/code-block';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@spark/registry/tabs';
import Link from 'next/link';

import { PackageManagerCommand } from './package-manager-command';

function example(
  component: ComponentEntry,
  packaged: boolean,
  source?: string
) {
  if (source) {
    return exampleSource(source, packaged);
  }

  const from = packaged ? '@surge-studio/spark' : component.importPath;
  const code = component.usage?.code ?? '';

  if (code.includes(component.importPath)) {
    return code.replace(component.importPath, from);
  }

  const tags = Array.from(code.matchAll(/<[A-Z]\w*/gu), (match) =>
    match[0].slice(1)
  );

  const names = [...new Set(tags)].join(', ');

  return `import { ${names} } from '${from}';\n\n${code}`;
}

export function ExampleCode({ code, label }: { code: string; label?: string }) {
  return (
    <CodeBlock className="bg-muted/40 dark:bg-muted/40 border-border grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2">
      <CodeBlockContent
        wrap
        className="max-h-96 [scrollbar-width:thin] py-3 ps-3 pe-1 text-xs leading-6 sm:ps-4 sm:text-[0.8125rem]"
      >
        {code}
      </CodeBlockContent>
      <CodeBlockCopyButton
        value={code}
        className="me-2 mt-2"
        size="icon-sm"
        aria-label={label ?? 'Copy example'}
        copiedLabel="Example copied"
      />
    </CodeBlock>
  );
}

export function Installation({
  component,
  source,
}: {
  component: ComponentEntry;
  source?: string;
}) {
  const upcoming =
    Boolean(source) &&
    component.categories.includes('studio') &&
    packageVersion.startsWith('1.1.');

  return (
    <Tabs defaultValue="registry">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">Installation</h2>
        <TabsList aria-label="Installation method" className="h-8 p-0.5">
          <TabsTrigger
            className="dark:data-active:bg-foreground/15 py-1 text-[0.8125rem]"
            value="registry"
          >
            shadcn CLI
          </TabsTrigger>
          <TabsTrigger
            className="dark:data-active:bg-foreground/15 py-1 text-[0.8125rem]"
            value="package"
          >
            npm package
          </TabsTrigger>
        </TabsList>
      </div>
      {['registry', 'package'].map((method) => {
        const packaged = method === 'package';

        return (
          <TabsContent key={method} value={method} className="mt-4 space-y-10">
            {packaged && upcoming ? (
              <p className="text-muted-foreground text-sm leading-6">
                This example is part of the next Spark release. Use the shadcn
                CLI tab to install its source from this preview.
              </p>
            ) : (
              <div className="space-y-4">
                {packaged ? (
                  <p className="text-muted-foreground text-sm leading-6">
                    Install{' '}
                    <a
                      href={`https://www.npmjs.com/package/@surge-studio/spark/v/${packageVersion}`}
                      className="text-foreground underline underline-offset-4"
                    >
                      Spark {packageVersion}
                    </a>{' '}
                    in your React 19 project. All components share your
                    shadcn/ui theme.
                  </p>
                ) : (
                  <p className="text-muted-foreground text-sm leading-6">
                    Add the editable source to a{' '}
                    <Link
                      className="text-foreground underline underline-offset-4"
                      href="/docs"
                    >
                      shadcn/ui project
                    </Link>
                    . The CLI uses the aliases in your components.json.
                    {source?.includes("from 'lucide-react'") &&
                      ' This example uses icons from lucide-react.'}
                  </p>
                )}
                <PackageManagerCommand
                  {...(packaged
                    ? { commands: getPackageInstallCommands(source) }
                    : { registryItem: component.slug })}
                />
                {packaged && (
                  <div className="space-y-2">
                    <p className="text-muted-foreground text-sm leading-6">
                      Add this after your Tailwind CSS v4 import.
                    </p>
                    <ExampleCode
                      label="Copy stylesheet import"
                      code="@import '@surge-studio/spark/tailwind.css';"
                    />
                  </div>
                )}
              </div>
            )}
            {component.usage && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold tracking-tight">Usage</h2>
                <ExampleCode
                  key={String(packaged)}
                  code={example(component, packaged, source)}
                />
                <p className="text-muted-foreground max-w-3xl text-sm leading-6">
                  {component.usage.note}
                </p>
              </section>
            )}
            {component.slug === 'surge-menu' && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold tracking-tight">
                  Custom content
                </h2>
                <p className="text-muted-foreground max-w-3xl text-sm leading-6">
                  Wrap a logo, icon or text. SurgeMenu supplies the button, so
                  keep links and other controls outside it.
                  {!packaged && (
                    <>
                      {' '}
                      For this example, add{' '}
                      <Link
                        className="text-foreground underline underline-offset-4"
                        href="/components/surge-logo"
                      >
                        Surge Logo
                      </Link>{' '}
                      separately.
                    </>
                  )}
                </p>
                <ExampleCode
                  label="Copy logo example"
                  code={menuLogoExample(packaged)}
                />
              </section>
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
