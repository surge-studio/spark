import { useFieldDrag } from '@spark/registry/internal/field-drag';
import { useStudioPreference } from '@spark/registry/internal/studio-preference';
import { useStudioSize } from '@spark/registry/internal/studio-size';
import { Layers, PanelLeft, PanelRight, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

type EditorPanel = 'sidebar' | 'inspector';

const defaults = {
  sidebarWidth: 264,
  inspectorWidth: 328,
  sidebarCollapsed: false,
  inspectorCollapsed: false,
};

type Preferences = typeof defaults;

function validPreferences(data: unknown): data is Preferences {
  if (!data || typeof data !== 'object') {
    return false;
  }

  return (
    'sidebarWidth' in data &&
    Number.isFinite(data.sidebarWidth) &&
    'inspectorWidth' in data &&
    Number.isFinite(data.inspectorWidth) &&
    'sidebarCollapsed' in data &&
    typeof data.sidebarCollapsed === 'boolean' &&
    'inspectorCollapsed' in data &&
    typeof data.inspectorCollapsed === 'boolean'
  );
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

interface DividerProps {
  panelId: string;
  label: string;
  value: number;
  min: number;
  max: number;
  initial: number;
  side: EditorPanel;
  onPreview: (width?: number) => void;
  onCommit: (width: number) => void;
}

function Divider({
  panelId,
  label,
  value,
  min,
  max,
  initial,
  side,
  onPreview,
  onCommit,
}: DividerProps) {
  const [resizing, setResizing] = useState(false);
  const direction = side === 'sidebar' ? 1 : -1;

  const drag = useFieldDrag<{
    x: number;
    start: number;
    direction: number;
    width: number;
  }>(false, (gesture, cancelled) => {
    setResizing(false);
    onPreview();

    if (!cancelled && gesture.width !== gesture.start) {
      onCommit(gesture.width);
    }
  });

  return (
    <div
      data-slot="editor-divider"
      data-resizing={resizing || undefined}
      role="separator"
      aria-orientation="vertical"
      aria-controls={panelId}
      aria-label={`Resize ${label}`}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} pixels`}
      title={`Drag to resize ${label}. Double-click to restore width.`}
      tabIndex={0}
      className="bg-border hover:bg-ring focus-visible:bg-ring data-resizing:bg-ring before:bg-border hover:before:bg-ring focus-visible:before:bg-ring focus-visible:ring-ring relative z-10 w-px cursor-col-resize touch-none outline-none select-none before:absolute before:top-1/2 before:-left-px before:h-8 before:w-[3px] before:-translate-y-1/2 before:rounded-full after:absolute after:-inset-x-1.5 after:inset-y-0 focus-visible:ring-1"
      style={{ gridArea: side === 'sidebar' ? 'start' : 'end' }}
      {...drag.handlers}
      onPointerDown={(event) => {
        const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';

        if (
          drag.begin(event, {
            x: event.clientX,
            start: value,
            width: value,
            direction: rtl ? -direction : direction,
          })
        ) {
          setResizing(true);
        }
      }}
      onPointerMove={(event) => {
        const gesture = drag.active.current;

        if (gesture?.id !== event.pointerId) {
          return;
        }

        const data = gesture.data;
        data.width = clamp(
          Math.round(data.start + data.direction * (event.clientX - data.x)),
          min,
          max
        );
        onPreview(data.width);
      }}
      onDoubleClick={() => onCommit(clamp(initial, min, max))}
      onKeyDown={(event) => {
        const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
        const amount = direction * (rtl ? -1 : 1) * (event.shiftKey ? 40 : 8);

        switch (event.key) {
          case 'ArrowLeft': {
            onCommit(clamp(value - amount, min, max));
            break;
          }

          case 'ArrowRight': {
            onCommit(clamp(value + amount, min, max));
            break;
          }

          case 'Home': {
            onCommit(min);
            break;
          }

          case 'End': {
            onCommit(max);
            break;
          }

          default: {
            return;
          }
        }

        event.preventDefault();
      }}
    />
  );
}

// These sizes and mobile arrangements are specific to the material editor.
export function useMaterialPanels(full: boolean, expanded: boolean) {
  const { ref, width, height } = useStudioSize();
  const [tab, setTab] = useState<EditorPanel | null>('inspector');

  const [saved, save] = useStudioPreference(
    'spark.materials.layout',
    defaults,
    validPreferences
  );

  const [draft, setDraft] = useState<Partial<Preferences>>();
  const current = { ...saved, ...draft };
  const compact = width > 0 && width < 1024;

  const left =
    full ||
    (!expanded && (compact ? tab === 'sidebar' : !current.sidebarCollapsed));

  const right =
    !full &&
    !expanded &&
    (compact ? tab === 'inspector' : !current.inspectorCollapsed);

  const budget = (width || 1280) - 362;

  const sidebarWidth = left
    ? clamp(
        current.sidebarWidth,
        224,
        Math.min(496, budget - (right ? 280 : 0))
      )
    : 0;

  const inspectorWidth = right
    ? clamp(current.inspectorWidth, 280, Math.min(520, budget - sidebarWidth))
    : 0;

  function divider(side: EditorPanel) {
    const first = side === 'sidebar';
    const key = first ? 'sidebarWidth' : 'inspectorWidth';

    const max = first
      ? Math.min(496, budget - inspectorWidth)
      : Math.min(520, budget - sidebarWidth);

    return (
      <Divider
        side={side}
        panelId={`material-${side}`}
        label={first ? 'Materials' : 'Inspector'}
        min={first ? 224 : 280}
        max={max}
        value={first ? sidebarWidth : inspectorWidth}
        initial={defaults[key]}
        onPreview={(next) =>
          setDraft(next === undefined ? undefined : { [key]: next })
        }
        onCommit={(next) => save({ ...saved, [key]: next })}
      />
    );
  }

  function toggle(side: EditorPanel) {
    const first = side === 'sidebar';
    const label = first ? 'Materials' : 'Inspector';
    const open = first ? left : right;

    const panelIcons = compact
      ? { sidebar: Layers, inspector: SlidersHorizontal }
      : { sidebar: PanelLeft, inspector: PanelRight };

    const Icon = panelIcons[side];
    const name = compact ? label : `${open ? 'Hide' : 'Show'} ${label}`;

    return (
      <button
        key={side}
        data-slot="editor-panel-toggle"
        type="button"
        aria-label={name}
        title={name}
        aria-controls={`material-${side}`}
        aria-pressed={compact ? open : undefined}
        aria-expanded={open}
        onClick={() => {
          if (compact) {
            setTab(open ? null : side);
          } else {
            save({ ...saved, [`${side}Collapsed`]: open });
          }
        }}
        className={cn(
          'text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium outline-none focus-visible:ring-2',
          compact
            ? 'hover:bg-muted aria-pressed:bg-muted aria-pressed:text-foreground h-9 flex-1'
            : 'hover:bg-background/75 bg-background/40 absolute top-3 z-10 size-8 backdrop-blur-sm sm:top-4',
          !compact && (first ? 'start-3 sm:start-4' : 'end-3 sm:end-4')
        )}
      >
        <Icon aria-hidden="true" className="size-4" />
        {compact && label}
      </button>
    );
  }

  function gridTemplate() {
    if (full || expanded) {
      return `"${full ? 'sidebar' : 'viewport'}" minmax(0,1fr) / minmax(0,1fr)`;
    }

    if (!compact) {
      return `"sidebar start viewport end inspector" minmax(0,1fr) / ${sidebarWidth}px ${left ? 1 : 0}px minmax(0,1fr) ${right ? 1 : 0}px ${inspectorWidth}px`;
    }

    if (!tab) {
      return '"viewport" minmax(0,1fr) "controls" auto / minmax(0,1fr)';
    }

    if (height < 420 && width >= 510) {
      return `"viewport controls" auto "viewport ${tab}" minmax(0,1fr) / minmax(0,1fr) min(45%,22rem)`;
    }

    return `"viewport" minmax(8rem,42%) "controls" auto "${tab}" minmax(0,1fr) / minmax(0,1fr)`;
  }

  const editing = !full && !expanded;

  return {
    ref,
    tab,
    setTab,
    compact,
    left,
    right,
    gridTemplate: gridTemplate(),
    leftHandle: editing && !compact && left && divider('sidebar'),
    rightHandle: editing && !compact && right && divider('inspector'),
    toggles: editing && (
      <>
        {toggle('sidebar')}
        {toggle('inspector')}
      </>
    ),
  };
}
