'use client';

import { getInstallCommands } from '@spark/content/catalog';
import {
  type PackageManager,
  type PackageManagerCommands,
} from '@spark/content/components';
import { Snippet } from '@spark/registry/snippet';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const packageManagers: readonly PackageManager[] = [
  'pnpm',
  'npm',
  'yarn',
  'bun',
];

type PackageManagerCommandProps =
  | { readonly commands: PackageManagerCommands }
  | { readonly registryItem: string };

export function PackageManagerCommand(props: PackageManagerCommandProps) {
  const [packageManager, setPackageManager] = useState<PackageManager>('pnpm');

  const [origin, setOrigin] = useState<string>();
  useEffect(() => setOrigin(globalThis.location.origin), []);

  const commands =
    'registryItem' in props
      ? getInstallCommands(props.registryItem, origin)
      : props.commands;

  return (
    <div className="space-y-2">
      <div
        className="flex flex-wrap gap-1"
        aria-label="Package manager"
        role="group"
      >
        {packageManagers.map((item) => {
          const isActive = packageManager === item;

          return (
            <button
              key={item}
              type="button"
              aria-pressed={isActive}
              onClick={() => setPackageManager(item)}
              className={cn(
                'text-muted-foreground hover:bg-muted hover:text-foreground rounded px-2.5 py-1 text-xs font-medium transition',
                isActive && 'bg-muted text-foreground'
              )}
            >
              {item}
            </button>
          );
        })}
      </div>
      <Snippet key={commands[packageManager]} cmd={commands[packageManager]} />
    </div>
  );
}
