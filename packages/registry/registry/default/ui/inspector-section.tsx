'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { useStudioPreference } from './studio-preference';
import { Switch } from './switch';

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

export interface InspectorSectionProps extends Omit<
  Collapsible.Root.Props,
  'children' | 'className' | 'render'
> {
  children?: ReactNode;
  className?: string;
  label: string;
  icon?: ReactNode;
  actions?: ReactNode;
  /** Store the expanded state of an uncontrolled section in this app's namespace. */
  storageKey?: string;
  modified?: boolean;
  onReset?: () => void;
  enabled?: boolean;
  defaultEnabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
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
  open,
  onOpenChange,
  storageKey,
  modified,
  onReset,
  enabled,
  defaultEnabled,
  onEnabledChange,
  ...props
}: InspectorSectionProps) {
  const [localOpen, setOpen] = useStudioPreference(
    open === undefined ? storageKey : undefined,
    defaultOpen,
    isBoolean
  );

  const [localEnabled, setEnabled] = useState(defaultEnabled ?? true);
  const active = enabled ?? localEnabled;

  const toggle =
    enabled !== undefined ||
    defaultEnabled !== undefined ||
    onEnabledChange !== undefined;

  return (
    <Collapsible.Root
      data-slot="inspector-section"
      data-modified={modified || undefined}
      data-enabled={toggle ? active : undefined}
      open={open ?? localOpen}
      onOpenChange={(next, details) => {
        onOpenChange?.(next, details);

        if (open === undefined && !details.isCanceled) {
          setOpen(next);
        }
      }}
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
          aria-description={modified ? 'Modified' : undefined}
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
            {modified && (
              <span
                data-slot="section-modified"
                aria-hidden="true"
                title="Modified"
                className="bg-primary size-1.5 shrink-0 rounded-full"
              />
            )}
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
        {(actions || onReset || toggle) && (
          <div
            data-slot="inspector-actions"
            className="relative col-start-2 row-start-1 flex items-center gap-1 px-1"
          >
            {actions}
            {onReset && (
              <button
                type="button"
                data-slot="section-reset"
                aria-label={`Reset ${label} section`}
                title={`Reset ${label} section`}
                disabled={props.disabled || modified === false}
                onClick={onReset}
                className="text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring grid size-8 place-items-center rounded-md outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-40"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
              </button>
            )}
            {toggle && (
              <Switch
                size="sm"
                className="mx-1 after:-inset-x-2"
                aria-label={`Enable ${label}`}
                checked={active}
                disabled={
                  props.disabled || (enabled !== undefined && !onEnabledChange)
                }
                onCheckedChange={(next) => {
                  if (enabled === undefined) {
                    setEnabled(next);
                  }

                  onEnabledChange?.(next);
                }}
              />
            )}
          </div>
        )}
      </div>
      <Collapsible.Panel
        data-slot="inspector-content"
        inert={!active}
        aria-disabled={!active || undefined}
        className={cn(
          'grid min-w-0 gap-3 px-5 pb-4 @max-[18rem]/section:px-3',
          !active && 'opacity-50',
          contentClassName
        )}
      >
        {children}
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
