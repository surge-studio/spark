import {
  DropdownMenu,
  DropdownMenuTrigger,
} from '@spark/registry/dropdown-menu';
import { PreviewCompare } from '@spark/registry/preview-compare';
import {
  ViewportToolbar,
  ViewportToolbarGroup,
} from '@spark/registry/viewport-toolbar';
import { Box, ChevronDown, Minus, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import {
  defaultView,
  previewModels,
  type Finish,
  type Material,
  type View,
} from './materials';
import { renderer } from './render';
import { Choices, MenuContent, Shortcuts, Tool } from './tools';

interface ViewportProps {
  material: Material;
  finish: Finish;
  view: View;
  setView: (view: View) => void;
  compare: boolean;
  setExpanded: (expanded: boolean) => void;
  editing: boolean;
}

export function Viewport({
  material,
  finish,
  view,
  setView,
  compare,
  setExpanded,
  editing,
}: ViewportProps) {
  const stage = useRef<HTMLElement>(null);
  const live = useRef<HTMLCanvasElement>(null);
  const original = useRef<HTMLCanvasElement>(null);
  const [draw] = useState(() => renderer());
  const [size, setSize] = useState(0);
  const [orbiting, setOrbiting] = useState(false);
  const gesture = useRef<{ x: number; y: number; initial: View } | null>(null);

  const stageStyle: CSSProperties & { '--zoom': number } = {
    '--zoom': view.zoom / 100,
  };

  const tile = view.model === 'Tile';

  const zoom = (delta: number) =>
    setView({ ...view, zoom: Math.max(50, Math.min(240, view.zoom + delta)) });

  const reset = () => setView({ ...defaultView, model: view.model });

  const angle = (initial: View, x: number, y: number) =>
    setView({ ...initial, yaw: initial.yaw + x, pitch: initial.pitch + y });

  useEffect(() => {
    const el = live.current!;

    const observer = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) {
        return;
      }

      const ratio = Math.max(1.6, globalThis.devicePixelRatio);
      const pixels = Math.round(entry.contentRect.width * ratio);
      setSize(Math.min(1400, Math.max(1, pixels)));
    });

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const resolution = orbiting || editing ? Math.min(510, size) : size;
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (original.current && resolution) {
        draw(original.current, resolution, {
          view,
          material,
          finish: material.finish,
        });
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [compare, draw, material, resolution, view]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (live.current && resolution) {
        draw(live.current, resolution, { view, material, finish });
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [draw, finish, material, resolution, view]);

  return (
    <section
      ref={stage}
      aria-label="Material preview"
      className="stage relative isolate h-full min-h-0 min-w-0 overflow-hidden select-none"
      style={stageStyle}
    >
      <div
        className={cn(
          'focus-visible:ring-ring absolute inset-0 flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-inset',
          !tile && 'cursor-grab touch-none active:cursor-grabbing'
        )}
        role="group"
        aria-label={
          tile ? 'Flat texture' : 'Rotate preview with arrow keys or drag'
        }
        tabIndex={tile ? undefined : 0}
        onPointerDown={(event) => {
          if (tile || !event.isPrimary || event.button !== 0) {
            return;
          }

          event.currentTarget.setPointerCapture(event.pointerId);
          gesture.current = {
            x: event.clientX,
            y: event.clientY,
            initial: view,
          };
        }}
        onPointerMove={(event) => {
          if (
            !gesture.current ||
            !event.currentTarget.hasPointerCapture(event.pointerId)
          ) {
            return;
          }

          setOrbiting(true);
          const { x, y, initial } = gesture.current;
          angle(
            initial,
            (event.clientX - x) * 0.009,
            (event.clientY - y) * 0.009
          );
        }}
        onLostPointerCapture={() => {
          gesture.current = null;
          setOrbiting(false);
        }}
        onDoubleClick={reset}
        onKeyDown={(event) => {
          if (tile) {
            return;
          }

          const step = event.shiftKey ? 0.45 : 0.12;

          switch (event.key) {
            case 'ArrowLeft': {
              angle(view, -step, 0);
              break;
            }

            case 'ArrowRight': {
              angle(view, step, 0);
              break;
            }

            case 'ArrowUp': {
              angle(view, 0, -step);
              break;
            }

            case 'ArrowDown': {
              angle(view, 0, step);
              break;
            }

            case 'Home': {
              reset();
              break;
            }

            default: {
              return;
            }
          }

          event.preventDefault();
        }}
        onWheel={(event) => {
          if (!event.ctrlKey && event.deltaY) {
            zoom(event.deltaY > 0 ? -5 : 5);
          }
        }}
      >
        {!tile && <div className="ground" aria-hidden="true" />}
        <PreviewCompare
          className="absolute inset-0 aspect-auto"
          labelsClassName="top-4 inset-x-14 sm:inset-x-16 sm:top-5"
          after={
            <canvas
              ref={live}
              role="img"
              aria-label={`${material.name} ${view.model.toLowerCase()} preview`}
              className={cn('model', tile && 'tile')}
            />
          }
          before={
            compare ? (
              <canvas
                ref={original}
                role="img"
                aria-label="Original preset"
                className={cn('model', tile && 'tile')}
              />
            ) : undefined
          }
        />
      </div>
      <ViewportToolbar
        fullscreenTarget={stage}
        fullscreenLabels={{ enter: 'Focus preview', exit: 'Exit focus mode' }}
        onFullscreenChange={setExpanded}
        className="view-controls"
        secondary={
          <ViewportToolbarGroup>
            <Shortcuts />
          </ViewportToolbarGroup>
        }
        collapseBelow={390}
      >
        <ViewportToolbarGroup>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={`Preview shape, ${view.model}`}
                  className="hover:bg-muted gap-1.5 px-2"
                />
              }
            >
              <Box />
              <span className="max-[375px]:hidden">{view.model}</span>
              <ChevronDown className="text-muted-foreground size-3.5" />
            </DropdownMenuTrigger>
            <MenuContent align="start">
              <Choices
                value={view.model}
                options={previewModels}
                onChoose={(model) => setView({ ...defaultView, model })}
              />
            </MenuContent>
          </DropdownMenu>
        </ViewportToolbarGroup>
        <ViewportToolbarGroup>
          <Tool
            label="Zoom out"
            onClick={() => zoom(-10)}
            disabled={view.zoom <= 50}
          >
            <Minus />
          </Tool>
          <button
            type="button"
            className="hover:bg-accent focus-visible:ring-ring w-12 rounded-sm py-1 text-[0.8125rem] font-medium tabular-nums focus-visible:ring-2"
            title="Reset zoom"
            aria-label={`Reset zoom, ${view.zoom}%`}
            onClick={() => zoom(100 - view.zoom)}
          >
            {view.zoom}%
          </button>
          <Tool
            label="Zoom in"
            onClick={() => zoom(10)}
            disabled={view.zoom >= 240}
          >
            <Plus />
          </Tool>
          <Tool label="Reset view" onClick={reset}>
            <RotateCcw />
          </Tool>
        </ViewportToolbarGroup>
      </ViewportToolbar>
    </section>
  );
}
