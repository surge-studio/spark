'use client';

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from '@spark/registry/dropdown-menu';
import { TooltipProvider } from '@spark/registry/tooltip';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Columns2,
  Download,
  FileJson2,
  Image as ImageIcon,
  Layers,
  Redo2,
  SlidersHorizontal,
  Undo2,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { SparkBrand } from '@/components/navigation/spark-brand';
import { Button, buttonVariants } from '@/components/ui/button';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

import { edit, initialHistory, type Edit } from './history';
import { Inspector, type SliderStyle } from './inspector';
import { Library } from './library';
import { defaultView, materials, type Material } from './materials';
import { download } from './render';
import { MenuContent, Tool } from './tools';
import { Viewport } from './viewport';

export function Editor() {
  const [screen, setScreen] = useState<'start' | 'editor' | 'browse'>('start');
  const full = screen !== 'editor';
  const focusNext = useRef<
    'presets-title' | 'editor-title' | 'browse-presets' | null
  >(null);
  const [material, setMaterial] = useState<Material>(materials[0]);
  const [all, setAll] = useState<
    Record<string, ReturnType<typeof initialHistory>>
  >(() =>
    Object.fromEntries(materials.map((item) => [item.id, initialHistory(item)]))
  );
  const history = all[material.id];
  const [view, setView] = useState(defaultView);
  const [compare, setCompare] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState('inspector');
  const [sliderStyle, setSliderStyle] = useState<SliderStyle>('Filled');
  function dispatch(action: Edit) {
    setAll((current) => ({
      ...current,
      [material.id]: edit(current[material.id], action),
    }));
  }
  function select(next: Material) {
    if (full || tab === 'library') {
      focusNext.current = 'editor-title';
    }
    setMaterial(next);
    setTab('inspector');
    setScreen('editor');
  }

  function closeBrowser() {
    focusNext.current = 'browse-presets';
    setScreen('editor');
  }

  useEffect(() => {
    const next = focusNext.current;
    if (!next) {
      return;
    }
    focusNext.current = null;
    document.getElementById(next)?.focus({ preventScroll: true });
  }, [screen, tab]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      // Native dialogs can live in a shadow root, as SurgeMenu does.
      // Text entry and overlays own Escape and undo. Sliders use native range inputs.
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event
          .composedPath()
          .some(
            (target) =>
              target instanceof Element &&
              target.matches(
                'input:not([type="range"]), textarea, [contenteditable="true"], dialog, [role="dialog"], [role="menu"]'
              )
          )
      ) {
        return;
      }
      if (full) {
        if (event.key === 'Escape' && screen === 'browse') {
          closeBrowser();
        }
        return;
      }
      if (event.key === 'Escape') {
        if (expanded) {
          setExpanded(false);
        } else {
          setCompare(false);
        }
      }
      if (!(event.metaKey || event.ctrlKey) || event.altKey) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        dispatch({ type: event.shiftKey || key === 'y' ? 'redo' : 'undo' });
      }
    }
    globalThis.addEventListener('keydown', shortcut);
    return () => globalThis.removeEventListener('keydown', shortcut);
  }, [material, expanded, full, screen]);

  return (
    <TooltipProvider delay={400}>
      <div className="studio-theme bg-background text-foreground flex h-dvh flex-col overflow-hidden antialiased">
        <header className="studio-header flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 max-[22.5rem]:px-2 sm:h-15 sm:px-5">
          <div className="flex min-w-0 items-center gap-4">
            <SparkBrand panelClassName="studio-theme" />
            <span className="bg-foreground/15 h-5 w-px max-[52rem]:hidden" />
            <span className="text-muted-foreground truncate text-sm font-medium max-[52rem]:hidden">
              UI for creative tools
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1 max-[24rem]:gap-0.5 sm:gap-2 md:gap-3">
            <ThemeSwitcher className="max-lg:hidden" />
            <ThemeSwitcher
              variant="toggle"
              className="max-[22.5rem]:size-8 lg:hidden"
            />
            <Link
              href="/docs"
              target="_blank"
              rel="noopener"
              title="Open Spark docs in a new tab"
              aria-label="Docs"
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'sm' }),
                'text-muted-foreground hover:text-foreground gap-2',
                'max-[22.5rem]:size-8',
                full ? 'max-[30rem]:size-9' : 'max-sm:size-9'
              )}
            >
              <BookOpen />
              <span className={full ? 'max-[30rem]:hidden' : 'max-sm:hidden'}>
                Docs
              </span>
            </Link>
            {full ? (
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  screen === 'start' ? select(material) : closeBrowser()
                }
                className="ms-1 gap-2"
              >
                {screen === 'start' ? 'Open editor' : 'Back to editor'}
                <ArrowRight className="max-[375px]:hidden" />
              </Button>
            ) : (
              <>
                <div className="bg-foreground/15 h-5 w-px max-sm:hidden" />
                <div className="flex items-center sm:gap-1.5">
                  <Tool
                    label="Undo"
                    aria-keyshortcuts="Meta+Z Control+Z"
                    disabled={!history.past.length}
                    onClick={() => dispatch({ type: 'undo' })}
                  >
                    <Undo2 />
                  </Tool>
                  <Tool
                    label="Redo"
                    aria-keyshortcuts="Meta+Shift+Z Control+Shift+Z"
                    disabled={!history.future.length}
                    onClick={() => dispatch({ type: 'redo' })}
                  >
                    <Redo2 />
                  </Tool>
                </div>
                <div className="bg-foreground/15 h-5 w-px max-sm:hidden" />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Compare"
                  aria-pressed={compare}
                  onClick={() => setCompare(!compare)}
                  className="text-foreground/90 aria-pressed:bg-primary/15 aria-pressed:text-primary max-sm:size-9 max-[22.5rem]:size-8"
                >
                  <Columns2 />
                  <span className="max-sm:hidden">Compare</span>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        size="sm"
                        className="gap-2 max-[30rem]:size-9 max-[22.5rem]:size-8"
                        aria-label="Export"
                      />
                    }
                  >
                    <Download />
                    <span className="max-[30rem]:hidden">Export</span>
                    <ChevronDown className="size-3.5 max-[30rem]:hidden" />
                  </DropdownMenuTrigger>
                  <MenuContent>
                    <DropdownMenuItem
                      onClick={() =>
                        download(
                          { material, finish: history.live, view },
                          'png'
                        )
                      }
                    >
                      <ImageIcon />
                      Preview PNG
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        download(
                          { material, finish: history.live, view },
                          'json'
                        )
                      }
                    >
                      <FileJson2 />
                      Settings JSON
                    </DropdownMenuItem>
                  </MenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </header>
        <main
          data-focus={expanded}
          className={cn('isolate min-h-0 flex-1', !full && 'workspace')}
        >
          <Library
            selected={screen === 'start' ? undefined : material}
            full={full}
            getFinish={(id) => all[id].saved}
            onSelect={select}
            onBrowse={() => {
              focusNext.current = 'presets-title';
              setScreen('browse');
            }}
            className={cn(
              !full && expanded && 'hidden',
              !full && tab !== 'library' && 'max-lg:hidden'
            )}
          />
          {screen !== 'start' && (
            <div className={full ? 'hidden' : 'contents'}>
              <h1 tabIndex={-1} className="sr-only" id="editor-title">
                {material.name} material editor
              </h1>
              <Viewport
                material={material}
                finish={history.live}
                view={view}
                setView={setView}
                compare={compare}
                expanded={expanded}
                setExpanded={setExpanded}
                editing={history.live !== history.saved}
              />
              <div
                className={cn(
                  'touch-tabs border-y px-4 py-2 lg:hidden',
                  expanded && 'hidden'
                )}
              >
                <ToggleGroup
                  value={[tab]}
                  onValueChange={([value]) => {
                    if (value) {
                      setTab(value);
                    }
                  }}
                  aria-label="Editor panels"
                  className="w-full gap-1"
                  spacing={1}
                >
                  <ToggleGroupItem
                    value="library"
                    className="text-muted-foreground aria-pressed:text-foreground flex-1"
                  >
                    <Layers />
                    Materials
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="inspector"
                    className="text-muted-foreground aria-pressed:text-foreground flex-1"
                  >
                    <SlidersHorizontal />
                    Inspector
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
              <Inspector
                key={material.id}
                sliderStyle={sliderStyle}
                onSliderStyleChange={setSliderStyle}
                material={material}
                finish={history.live}
                saved={history.saved}
                dispatch={dispatch}
                className={cn(
                  'inspector',
                  expanded && 'hidden',
                  tab !== 'inspector' && 'max-lg:hidden'
                )}
              />
            </div>
          )}
        </main>
      </div>
    </TooltipProvider>
  );
}
