'use client';

import type { ComponentEntry } from '@spark/content/components';
import { packageInstallCommands, packageVersion } from '@spark/content/docs';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@spark/registry/tabs';
import { Check, Copy } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

import { PackageManagerCommand } from './package-manager-command';

function example(component: ComponentEntry, packaged: boolean) {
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
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  return (
    <div className="bg-muted/40 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 rounded-lg border">
      <pre className="py-3 ps-3 font-mono text-xs leading-6 text-pretty wrap-anywhere whitespace-pre-wrap sm:ps-4 sm:text-[0.8125rem]">
        {code.split(/(?<quoted>'[^'\n]+';?)/u).map((part, index) =>
          part.startsWith("'") ? (
            <span key={index} className="inline-block max-w-full align-top">
              {part}
            </span>
          ) : (
            part
          )
        )}
      </pre>
      <Button
        variant="ghost"
        size="icon-sm"
        className="me-2 mt-2"
        aria-label={copied ? 'Example copied' : (label ?? 'Copy example')}
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setManual(false);
            setTimeout(() => setCopied(false), 1600);
          } catch {
            setManual(true);
          }
        }}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      {manual && (
        <p
          role="status"
          className="text-muted-foreground col-span-2 px-4 pb-3 text-sm"
        >
          Clipboard unavailable. Select the example to copy it.
        </p>
      )}
    </div>
  );
}

export function Installation({ component }: { component: ComponentEntry }) {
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
                  in your React 19 project. All components share your shadcn/ui
                  theme.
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
                </p>
              )}
              <PackageManagerCommand
                {...(packaged
                  ? { commands: packageInstallCommands }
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
            {component.usage && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold tracking-tight">Usage</h2>
                <ExampleCode
                  key={String(packaged)}
                  code={example(component, packaged)}
                />
                <p className="text-muted-foreground max-w-3xl text-sm leading-6">
                  {component.usage.note}
                </p>
              </section>
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
