'use client';

import type { ControlName } from '@spark/content/components';
import { ColorField, ColorPaletteProvider } from '@spark/registry/color-field';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@spark/registry/dialog';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@spark/registry/dropdown-menu';
import { Input } from '@spark/registry/input';
import { InspectorSection } from '@spark/registry/inspector-section';
import { LogoPreviewCard } from '@spark/registry/logo-preview-card';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@spark/registry/popover';
import { PresetLayoutSwitch as LayoutSwitch } from '@spark/registry/preset-browser';
import { PresetPicker } from '@spark/registry/preset-picker';
import { PreviewCompare } from '@spark/registry/preview-compare';
import { SliderField } from '@spark/registry/slider-field';
import { Snippet } from '@spark/registry/snippet';
import { SurgeLogo } from '@spark/registry/surge-logo';
import { SurgeMenu } from '@spark/registry/surge-menu';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@spark/registry/tabs';
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@spark/registry/tooltip';
import {
  Bookmark,
  Check,
  Grid2X2,
  List,
  Magnet,
  FlipHorizontal2,
  ChevronDown,
  Keyboard,
  Sun,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { Swatch } from '@/components/editor/library';
import { materials } from '@/components/editor/materials';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

import PresetBrowserPreview from './studio/preset-browser';
import ViewportToolbarPreview from './studio/viewport-toolbar';

function Example({ children }: { children: ReactNode }) {
  return (
    <div
      data-preview="example"
      className="flex min-h-40 flex-wrap items-center justify-center gap-4 rounded-lg border p-6"
    >
      {children}
    </div>
  );
}

function PresetPickerPreview() {
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [value, setValue] = useState(materials[0].id);

  return (
    <Example>
      <div className="grid w-full max-w-md gap-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Materials</span>
          <LayoutSwitch layout={layout} onChange={setLayout} />
        </div>
        <PresetPicker
          label="Materials"
          layout={layout}
          className={
            layout === 'grid' ? 'grid-cols-2 sm:grid-cols-4' : undefined
          }
          value={value}
          onValueChange={setValue}
          options={materials.slice(0, 4).map((material) => ({
            label: material.name,
            value: material.id,
            description: layout === 'list' ? material.family : undefined,
            preview: (
              <Swatch material={material} className="size-3/4 object-contain" />
            ),
          }))}
        />
      </div>
    </Example>
  );
}

export function SliderFieldPreview() {
  const [value, setValue] = useState(45);
  const [saved, setSaved] = useState(value);
  const [inline, setInline] = useState(false);

  return (
    <Example>
      <div className="grid w-full max-w-sm gap-3">
        <SliderField
          label="Rotation"
          layout={inline ? 'inline' : 'stacked'}
          unit="°"
          min={-180}
          max={180}
          step={0.5}
          value={value}
          resetValue={45}
          onValueChange={setValue}
          onValueCommit={setSaved}
        />
        <div className="text-muted-foreground flex justify-between text-sm tabular-nums">
          <span>Live {value}°</span>
          <span>Committed {saved}°</span>
        </div>
        <label className="text-muted-foreground flex cursor-pointer items-center justify-between gap-3 border-t pt-3 text-sm">
          Inline layout
          <Switch
            aria-label="Inline layout"
            checked={inline}
            onCheckedChange={setInline}
          />
        </label>
      </div>
    </Example>
  );
}

export function FilledSliderPreview() {
  const [balance, setBalance] = useState(-0.35);
  const [locked, setLocked] = useState(false);

  return (
    <section id="filled" className="scroll-mt-20 space-y-4">
      <h2 className="text-xl font-semibold tracking-tight">Filled sliders</h2>
      <div className="rounded-lg border px-5 py-6 sm:px-8">
        <div className="mx-auto grid max-w-sm gap-6">
          <SliderField
            label="Roughness"
            layout="filled"
            defaultValue={31}
            unit="%"
            step={0.1}
          />
          <SliderField
            label="Exposure"
            layout="filled"
            defaultValue={0.5}
            unit=" EV"
            min={-2}
            max={2}
            step={0.5}
            bipolar
            ticks
          />
          <SliderField
            label="Balance"
            layout="filled"
            value={balance}
            onValueChange={setBalance}
            min={-1}
            max={1}
            resetValue={0}
            step={0.01}
            precision={2}
            bipolar
            minLabel="Left"
            maxLabel="Right"
            snapPoints={[-0.5, 0, 0.5]}
            snapThreshold={0.05}
            locked={locked}
            onLockedChange={setLocked}
            getAriaValueText={(n) =>
              n === 0
                ? 'Center'
                : `${Math.round(Math.abs(n) * 100)}% ${n < 0 ? 'left' : 'right'}`
            }
            actions={
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={locked}
                aria-label="Mirror balance"
                title="Mirror balance"
                onClick={() => setBalance(-balance)}
              >
                <FlipHorizontal2 />
              </Button>
            }
          />
          <div className="grid gap-2 border-t pt-6">
            <SliderField
              label="Metallic"
              layout="compact"
              defaultValue={68}
              unit="%"
            />
            <SliderField
              label="Relief"
              layout="compact"
              defaultValue={24}
              unit="%"
            />
          </div>
        </div>
      </div>
      <p className="text-muted-foreground max-w-2xl text-sm leading-6">
        Exposure moves in half stops. Drag Balance near a notch to snap, or use
        the arrow keys for finer steps. Mirror swaps sides. Lock protects the
        current value.
      </p>
    </section>
  );
}

function ColorFieldPreview() {
  const material = materials[0];
  const [color, setColor] = useState(material.finish.color);
  const [fleck, setFleck] = useState(material.fleck);

  return (
    <Example>
      <div className="grid w-full max-w-sm gap-3">
        <div className="flex items-center gap-3 border-b pb-3">
          <Swatch
            material={{ ...material, fleck }}
            finish={{ ...material.finish, color }}
            className="size-14"
          />
          <div>
            <p className="text-sm font-medium">{material.name}</p>
            <p className="text-muted-foreground text-xs">{material.family}</p>
          </div>
        </div>
        <ColorPaletteProvider
          palette={materials.slice(0, 6).map((item) => item.finish.color)}
        >
          <ColorField
            label="Base color"
            eyeDropper
            value={color}
            onValueChange={setColor}
            resetValue={material.finish.color}
          />
          <ColorField
            label="Flecks"
            value={fleck}
            resetValue={material.fleck}
            onValueChange={setFleck}
            eyeDropper
          />
        </ColorPaletteProvider>
      </div>
    </Example>
  );
}

function InspectorPreview() {
  const [tint, setTint] = useState('#38968B');
  const [roughness, setRoughness] = useState(38);
  const [metallic, setMetallic] = useState(78);
  const [enabled, setEnabled] = useState(true);

  return (
    <InspectorSection
      data-preview="example"
      className="mx-auto w-full max-w-sm rounded-lg border"
      label="Surface"
      storageKey="spark.guides.surface"
      enabled={enabled}
      onEnabledChange={setEnabled}
      modified={roughness !== 38 || metallic !== 78 || tint !== '#38968B'}
      onReset={() => {
        setTint('#38968B');
        setRoughness(38);
        setMetallic(78);
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">Base color</span>
        <ColorField
          label="Base color"
          layout="compact"
          value={tint}
          onValueChange={setTint}
          resetValue="#38968B"
          recentLimit={6}
          eyeDropper
        />
      </div>
      <SliderField
        label="Roughness"
        unit="%"
        layout="filled"
        value={roughness}
        resetValue={38}
        onValueChange={setRoughness}
      />
      <SliderField
        label="Metallic"
        unit="%"
        layout="compact"
        value={metallic}
        resetValue={78}
        onValueChange={setMetallic}
      />
    </InspectorSection>
  );
}

function ButtonPreview() {
  const [saved, setSaved] = useState(false);

  return (
    <Example>
      <Button
        type="button"
        onClick={() => setSaved(!saved)}
        aria-pressed={saved}
      >
        {saved ? <Check /> : <Bookmark />}
        {saved ? 'Saved' : 'Save preset'}
      </Button>
      <Button
        type="button"
        variant="outline"
        disabled={!saved}
        onClick={() => setSaved(false)}
      >
        Reset
      </Button>
    </Example>
  );
}

function SliderPreview() {
  const [value, setValue] = useState(40);

  return (
    <Example>
      <Slider
        aria-label="Size"
        value={value}
        className="max-w-48"
        step={2}
        onValueChange={setValue}
      />
      <output className="w-14 text-right tabular-nums">{value} px</output>
    </Example>
  );
}

function ThemePreview() {
  return (
    <Example>
      <div className="grid w-full max-w-sm divide-y text-sm">
        <div className="flex items-center justify-between gap-2 pb-3">
          <span>Appearance</span>
          <ThemeSwitcher />
        </div>
        <div className="flex items-center justify-between gap-2 pt-3">
          <span>Dark mode</span>
          <ThemeSwitcher
            variant="toggle"
            className="border-input bg-background border shadow-xs"
          />
        </div>
      </div>
    </Example>
  );
}

function MenuPreview() {
  const button =
    'hover:bg-accent! aria-expanded:bg-accent! focus-visible:outline-ring rounded-md';

  return (
    <Example>
      <div className="[&_figcaption]:text-muted-foreground grid grid-cols-2 gap-6 text-center text-sm sm:gap-12">
        <figure className="grid justify-items-center gap-2">
          <SurgeMenu
            current="spark"
            className={button}
            label="Surge projects, dot grid"
          />
          <figcaption>Default grid</figcaption>
        </figure>
        <figure className="grid justify-items-center gap-2">
          <SurgeMenu
            current="spark"
            className={button}
            label="Surge projects, logo"
          >
            <SurgeLogo variant="symbol" className="w-5" />
          </SurgeMenu>
          <figcaption>With a logo</figcaption>
        </figure>
      </div>
    </Example>
  );
}

function DropdownPreview() {
  const [mode, setMode] = useState('Perspective');

  return (
    <Example>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          {mode}
          <ChevronDown />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value={mode} onValueChange={setMode}>
            <DropdownMenuRadioItem closeOnClick value="Perspective">
              Perspective
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem closeOnClick value="Orthographic">
              Orthographic
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </Example>
  );
}

const controls = {
  'preset-browser': { Preview: PresetBrowserPreview },
  'viewport-toolbar': { Preview: ViewportToolbarPreview },
  input: {
    Preview: () => (
      <Example>
        <label className="grid w-full max-w-xs gap-2 text-sm font-medium">
          Preset name
          <Input placeholder="Untitled" />
        </label>
      </Example>
    ),
  },
  'dropdown-menu': { Preview: DropdownPreview },
  tabs: {
    Preview: () => (
      <Example>
        <Tabs defaultValue="surface" className="w-full max-w-xs">
          <TabsList className="w-full" aria-label="Material panels">
            <TabsTrigger value="surface" className="flex-1">
              Surface
            </TabsTrigger>
            <TabsTrigger value="lighting" className="flex-1">
              Lighting
            </TabsTrigger>
          </TabsList>
          <TabsContent className="mt-4" value="surface" keepMounted>
            <SliderField label="Roughness" defaultValue={38} unit="%" />
          </TabsContent>
          <TabsContent className="mt-4" value="lighting" keepMounted>
            <SliderField
              label="Exposure"
              min={-2}
              max={2}
              step={0.1}
              defaultValue={0}
              unit=" EV"
            />
          </TabsContent>
        </Tabs>
      </Example>
    ),
  },
  dialog: {
    Preview: () => (
      <Example>
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>
            <Keyboard />
            Keyboard shortcuts
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Keyboard shortcuts</DialogTitle>
              <DialogDescription>
                Use these keys in the material editor.
              </DialogDescription>
            </DialogHeader>
            <p className="text-sm">
              Use the arrow keys to orbit the model. Press Home to reset the
              camera or Escape to leave focus mode.
            </p>
            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
      </Example>
    ),
  },
  tooltip: {
    Preview: () => (
      <Example>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              className="cursor-help border-b border-dashed text-sm font-medium"
              type="button"
            >
              Roughness
            </TooltipTrigger>
            <TooltipContent>Higher values soften reflections.</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </Example>
    ),
  },
  popover: {
    Preview: () => (
      <Example>
        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>
            <Sun />
            Lighting
            <ChevronDown />
          </PopoverTrigger>
          <PopoverContent
            aria-label="Lighting"
            className="max-w-[calc(100vw-2rem)]"
          >
            <SliderField
              label="Exposure"
              defaultValue={0}
              min={-2}
              max={2}
              step={0.1}
              unit=" EV"
            />
          </PopoverContent>
        </Popover>
      </Example>
    ),
  },
  'surge-menu': { Preview: MenuPreview },
  'color-field': { Preview: ColorFieldPreview },
  'inspector-section': { Preview: InspectorPreview },
  'preset-picker': { Preview: PresetPickerPreview },
  'preview-compare': {
    Preview: () => (
      <PreviewCompare
        className="bg-muted rounded-lg"
        before={<Swatch material={materials[0]} className="h-2/3 w-auto" />}
        after={<Swatch material={materials[2]} className="h-2/3 w-auto" />}
      />
    ),
  },
  button: { Preview: ButtonPreview },
  slider: { Preview: SliderPreview },
  'slider-field': { Preview: SliderFieldPreview },
  switch: {
    Preview: () => (
      <Example>
        <label className="flex items-center gap-2">
          <Switch aria-label="Show grid" defaultChecked />
          Show grid
        </label>
      </Example>
    ),
  },
  toggle: {
    Preview: () => (
      <Example>
        <Toggle variant="outline">
          <Magnet />
          Snap
        </Toggle>
      </Example>
    ),
  },
  'toggle-group': {
    Preview: () => (
      <Example>
        <ToggleGroup
          aria-label="Library view"
          defaultValue={['grid']}
          variant="outline"
        >
          <ToggleGroupItem value="grid">
            <Grid2X2 />
            Grid
          </ToggleGroupItem>
          <ToggleGroupItem value="list">
            <List />
            List
          </ToggleGroupItem>
        </ToggleGroup>
      </Example>
    ),
  },
  'theme-switcher': { Preview: ThemePreview },
  'theme-provider': { Preview: ThemePreview },
  snippet: {
    Preview: () => (
      <Example>
        <Snippet cmd="pnpm dev" />
      </Example>
    ),
  },
  'logo-preview-card': {
    Preview: () => (
      <LogoPreviewCard label="Surge symbol">
        <SurgeLogo variant="symbol" />
      </LogoPreviewCard>
    ),
  },
} satisfies Record<ControlName, { Preview: () => ReactNode }>;

export function isControlName(name: string): name is ControlName {
  return Object.hasOwn(controls, name);
}

export function ControlPreview({ name }: { name: keyof typeof controls }) {
  const { Preview } = controls[name];

  return <Preview />;
}
