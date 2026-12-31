'use client';

import { Popover } from '@base-ui/react/popover';
import { Ellipsis, Maximize, Minimize } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';

import { cn } from '@/lib/utils';

import {
  PortalContainerContext,
  usePortalContainer,
  type PortalContainer,
} from './portal-container';
import { useStudioSize } from './studio-size';

export interface ViewportToolbarProps {
  /** Primary controls stay on the canvas. */
  children: ReactNode;
  label?: string;
  className?: string;
  position?:
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end';
  /** Move less common controls behind an overflow trigger on small canvases. */
  secondary?: ReactNode;
  collapseBelow?: number;
  /** Mount a single fullscreen toggle when a viewport ref is supplied. */
  fullscreenTarget?: RefObject<HTMLElement | null>;
  fullscreenLabels?: { enter: string; exit: string };
  onFullscreenChange?: (active: boolean) => void;
  portalContainer?: PortalContainer;
}

// Embedded editors sometimes cannot request native fullscreen. Maximise the
// Existing viewport in place so canvas state, focus and listeners survive.
function maximize(target: HTMLElement) {
  const style = target.style;
  const doc = target.ownerDocument;
  const bodyOverflow = doc.body.style.overflow;

  const saved = ['position', 'inset', 'z-index', 'width', 'height'].map(
    (name) => ({
      name,
      value: style.getPropertyValue(name),
      priority: style.getPropertyPriority(name),
    })
  );

  Object.assign(style, {
    position: 'fixed',
    inset: '0',
    zIndex: '2147483646',
    width: '100%',
    height: '100%',
  });
  doc.body.style.overflow = 'hidden';
  const inactive: HTMLElement[] = [];

  for (
    let el: HTMLElement | null = target;
    el && el !== doc.body;
    el = el.parentElement
  ) {
    for (const sibling of el.parentElement?.children ?? []) {
      if (sibling !== el && sibling instanceof HTMLElement && !sibling.inert) {
        sibling.inert = true;
        inactive.push(sibling);
      }
    }
  }

  return () => {
    doc.body.style.overflow = bodyOverflow;

    for (const { name, value, priority } of saved) {
      style.setProperty(name, value, priority);
    }

    for (const sibling of inactive) {
      sibling.inert = false;
    }
  };
}

function useViewportFullscreen(
  target: ViewportToolbarProps['fullscreenTarget'],
  onChange: ViewportToolbarProps['onFullscreenChange']
) {
  const [expanded, setExpanded] = useState(false);
  const active = useRef(false);
  const restore = useRef<(() => void) | null>(null);
  const busy = useRef(false);
  const notify = useRef(onChange);
  useEffect(() => {
    notify.current = onChange;
  }, [onChange]);
  useEffect(() => {
    const el = target?.current;

    if (!el) {
      return;
    }

    const doc = el.ownerDocument;
    active.current = doc.fullscreenElement === el;
    setExpanded(active.current);

    function sync() {
      const live = doc.fullscreenElement === el || Boolean(restore.current);

      if (active.current !== live) {
        active.current = live;
        setExpanded(live);
        notify.current?.(live);
      }
    }

    function escape(event: KeyboardEvent) {
      if (
        !active.current ||
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        event
          .composedPath()
          .some(
            (node) =>
              node instanceof Element &&
              node.matches('[role="dialog"], [role="menu"], [role="listbox"]')
          )
      ) {
        return;
      }

      event.preventDefault();

      if (restore.current) {
        restore.current();
        restore.current = null;
        sync();
      } else if (doc.fullscreenElement === el) {
        void doc.exitFullscreen().catch(sync);
      }
    }

    doc.addEventListener('fullscreenchange', sync);
    doc.addEventListener('keydown', escape);

    return () => {
      doc.removeEventListener('fullscreenchange', sync);
      doc.removeEventListener('keydown', escape);
      restore.current?.();
      restore.current = null;

      if (doc.fullscreenElement === el) {
        void doc.exitFullscreen().catch(() => {});
      }
    };
  }, [target]);

  async function toggle() {
    const el = target?.current;

    if (!el || busy.current) {
      return;
    }

    const doc = el.ownerDocument;

    if (restore.current) {
      restore.current();
      restore.current = null;
      active.current = false;
      setExpanded(false);
      notify.current?.(false);

      return;
    }

    busy.current = true;

    try {
      if (doc.fullscreenElement === el) {
        await doc.exitFullscreen().catch(() => {});
      } else {
        if (doc.fullscreenEnabled && el.requestFullscreen) {
          try {
            await el.requestFullscreen();

            return;
          } catch {
            // Try an in-page viewport when an iframe denies fullscreen.
          }
        }

        if (el.isConnected && target?.current === el) {
          restore.current = maximize(el);
          active.current = true;
          setExpanded(true);
          notify.current?.(true);
        }
      }
    } finally {
      busy.current = false;
    }
  }

  return { expanded, toggle };
}

const toolClass =
  'text-muted-foreground hover:text-foreground hover:bg-accent focus-visible:ring-ring inline-flex size-8 shrink-0 items-center justify-center rounded-md outline-none focus-visible:ring-2 pointer-coarse:size-9';

export function ViewportToolbarGroup({
  label,
  children,
  className,
}: {
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="viewport-toolbar-group"
      role={label ? 'group' : undefined}
      aria-label={label}
      className={cn(
        'not-first:before:bg-border flex shrink-0 items-center gap-1 not-first:before:me-1 not-first:before:h-4 not-first:before:w-px',
        className
      )}
    >
      {children}
    </div>
  );
}

export function ViewportToolbar({
  children,
  label = 'View controls',
  className,
  position = 'bottom',
  secondary,
  collapseBelow = 440,
  fullscreenTarget,
  fullscreenLabels = { enter: 'Enter fullscreen', exit: 'Exit fullscreen' },
  onFullscreenChange,
  portalContainer,
}: ViewportToolbarProps) {
  const { ref, width } = useStudioSize();

  const { expanded, toggle } = useViewportFullscreen(
    fullscreenTarget,
    onFullscreenChange
  );

  const container = usePortalContainer(
    portalContainer ?? (expanded ? fullscreenTarget : undefined)
  );

  const top = position.startsWith('top');
  const centered = position === 'top' || position === 'bottom';
  const title = expanded ? fullscreenLabels.exit : fullscreenLabels.enter;
  const compact = width > 0 && width < collapseBelow;

  return (
    <PortalContainerContext.Provider value={container}>
      <div
        ref={ref}
        data-slot="viewport-toolbar-anchor"
        data-position={position}
        className={cn(
          'pointer-events-none absolute inset-x-2 z-20 flex',
          top ? 'top-3 sm:top-5' : 'bottom-3 sm:bottom-5',
          position.endsWith('start') && 'justify-start',
          position.endsWith('end') && 'justify-end',
          centered && 'justify-center'
        )}
      >
        <div
          data-slot="viewport-toolbar"
          role="group"
          aria-label={label}
          data-compact={compact || undefined}
          className={cn(
            'bg-background/90 text-foreground border-border pointer-events-auto flex max-w-full [scrollbar-width:none] items-center gap-1 overflow-x-auto overscroll-contain rounded-lg border p-1 whitespace-nowrap shadow-sm backdrop-blur-md',
            className
          )}
        >
          {children}
          {secondary &&
            (compact ? (
              <Popover.Root>
                <Popover.Trigger
                  type="button"
                  aria-label="More view controls"
                  title="More view controls"
                  className={toolClass}
                >
                  <Ellipsis aria-hidden="true" className="size-4" />
                </Popover.Trigger>
                <Popover.Portal container={container}>
                  <Popover.Positioner
                    className="z-50"
                    side={top ? 'bottom' : 'top'}
                    sideOffset={8}
                    collisionPadding={8}
                  >
                    <Popover.Popup
                      aria-label="More view controls"
                      className="bg-popover text-popover-foreground border-border flex max-w-(--available-width) items-center gap-1 rounded-lg border p-1 shadow-md outline-none"
                    >
                      {secondary}
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            ) : (
              secondary
            ))}
          {fullscreenTarget && (
            <button
              type="button"
              aria-label={title}
              aria-pressed={expanded}
              title={title}
              onClick={toggle}
              className={toolClass}
            >
              {expanded ? (
                <Minimize aria-hidden="true" className="size-4" />
              ) : (
                <Maximize aria-hidden="true" className="size-4" />
              )}
            </button>
          )}
        </div>
      </div>
    </PortalContainerContext.Provider>
  );
}
