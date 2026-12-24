'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface InspectorSectionProps extends Omit<
  Collapsible.Root.Props,
  'children' | 'className' | 'render'
> {
  children?: ReactNode;
  className?: string;
  label: string;
  icon?: ReactNode;
  actions?: ReactNode;
  contentClassName?: string;
}

export function InspectorSection({
  label,
  icon,
  actions,
  children,
  className,
  contentClassName,
  defaultOpen = true,
  ...props
}: InspectorSectionProps) {
  return (
    <Collapsible.Root
      data-slot="inspector-section"
      defaultOpen={defaultOpen}
      className={cn(
        'border-border text-foreground @container/section border-t',
        className
      )}
      {...props}
    >
      <div
        data-slot="inspector-header"
        className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center"
      >
        <Collapsible.Trigger
          type="button"
          className="group hover:bg-muted/30 focus-visible:ring-ring col-span-full row-start-1 grid min-w-0 grid-cols-subgrid items-center px-5 py-4 text-left text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-inset disabled:opacity-50 @max-[18rem]/section:px-3"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            {icon && (
              <span
                aria-hidden="true"
                className="text-muted-foreground shrink-0 [&_svg]:size-4"
              >
                {icon}
              </span>
            )}
            <span className="truncate">{label}</span>
          </span>
          <span
            className="col-start-3 flex w-9 justify-center"
            aria-hidden="true"
          >
            <ChevronDown
              data-slot="inspector-chevron"
              className="text-muted-foreground size-4 group-aria-[expanded=false]:-rotate-90 motion-safe:transition-transform"
            />
          </span>
        </Collapsible.Trigger>
        {actions && (
          <div
            data-slot="inspector-actions"
            className="relative col-start-2 row-start-1 flex items-center gap-1 px-1"
          >
            {actions}
          </div>
        )}
      </div>
      <Collapsible.Panel
        data-slot="inspector-content"
        className={cn(
          'grid min-w-0 gap-3 px-5 pb-4 @max-[18rem]/section:px-3',
          contentClassName
        )}
      >
        {children}
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
