import { SliderField, type SliderFieldProps } from '@surge-studio/spark';
import { Button } from '@surge-studio/spark/button';
import {
  ColorField,
  ColorPaletteProvider,
} from '@surge-studio/spark/color-field';
import { Input } from '@surge-studio/spark/input';
import { InspectorSection } from '@surge-studio/spark/inspector-section';
import { PresetBrowser } from '@surge-studio/spark/preset-browser';
import {
  PresetPicker,
  type PresetOption,
  type PresetPickerProps,
} from '@surge-studio/spark/preset-picker';
import { ThemeProvider } from '@surge-studio/spark/theme-provider';
import {
  ThemeSwitcher,
  type ThemePreference,
} from '@surge-studio/spark/theme-switcher';
import { Toggle } from '@surge-studio/spark/toggle';
import {
  ViewportToolbar,
  ViewportToolbarGroup,
} from '@surge-studio/spark/viewport-toolbar';
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

const bounds = {
  min: -1.25,
  max: 2.75,
  step: 0.1,
  unit: ' EV',
} satisfies Partial<SliderFieldProps>;

// @ts-expect-error A design tool must pass a number, not an array or a string.
const invalid: SliderFieldProps = { label: 'Exposure', value: '0.55' };

void invalid;

function Consumer() {
  const [value, setValue] = useState(0.55);
  const [commits, setCommits] = useState<number[]>([]);
  const [color, setColor] = useState('#38968B');
  const [colors, setColors] = useState<string[]>([]);

  return (
    <div className="grid gap-6 p-6">
      <SliderField
        {...bounds}
        label="Exposure"
        value={value}
        resetValue={0.55}
        onValueChange={setValue}
        onValueCommit={(next) => setCommits((before) => [...before, next])}
      />
      <SliderField label="Roughness" defaultValue={38} unit="%" />
      <SliderField label="Angle" defaultValue={15} disabled unit="°" />
      <div className="text-muted-foreground border-input flex items-center justify-between border-t pt-3 text-sm tabular-nums">
        <span>Live {value} EV</span>
        <span>Commits {commits.length}</span>
      </div>
      <output className="sr-only" data-testid="numbers">
        {JSON.stringify({ value, commits })}
      </output>
      <ColorField
        label="Base color"
        resetValue="#38968B"
        value={color}
        palette={[
          '#38968B',
          '#B16C45',
          '#E9C781',
          '#355CCC',
          '#B7BDCA',
          '#2C292D',
        ]}
        onValueChange={setColor}
        onValueCommit={(next) => setColors((before) => [...before, next])}
      />
      <output className="sr-only" data-testid="colors">
        {JSON.stringify({ color, colors })}
      </output>
      <SliderField
        label="Size"
        defaultValue={70}
        step={7}
        max={100}
        unit="px"
        layout="inline"
        scrub={false}
      />
      <ColorField label="Disabled color" disabled defaultValue="#123" />
      <SliderField
        label="Gain"
        min={-2}
        max={2}
        step={0.5}
        defaultValue={0.5}
        unit=" EV"
        layout="filled"
        ticks
      />
      <SliderField
        label="Strength"
        name="strength"
        defaultValue={42}
        unit="%"
        layout="compact"
      />
    </div>
  );
}

const surfaces = [
  {
    value: 'bronze',
    label: 'Bronze',
    description: 'Warm metal',
    preview: <span className="aspect-square w-2/3 rounded-full bg-amber-700" />,
  },
  {
    value: 'jade',
    label: 'Jade',
    description: 'Cool ceramic',
    preview: <span className="aspect-square w-2/3 rounded-full bg-teal-600" />,
  },
  {
    value: 'stone',
    label: 'Stone',
    disabled: true,
    preview: (
      <span className="aspect-square w-2/3 rounded-full bg-neutral-500" />
    ),
  },
] satisfies PresetOption[];

function Presets() {
  const [value, setValue] = useState('bronze');

  const shared = { value, options: surfaces } satisfies Pick<
    PresetPickerProps,
    'value' | 'options'
  >;

  return (
    <div className="grid gap-6 p-6">
      <PresetPicker
        {...shared}
        label="Library"
        className="grid-cols-3"
        onActivate={setValue}
      />
      <PresetPicker
        {...shared}
        label="Sidebar"
        layout="list"
        onValueChange={setValue}
      />
    </div>
  );
}

function Inspector() {
  return (
    <div className="mx-auto max-w-sm py-4">
      <form className="mb-4 flex items-center gap-2 px-5">
        <Input aria-label="Preset name" defaultValue="Verdigris" />
        <Button type="reset" variant="outline">
          Reset name
        </Button>
      </form>
      <InspectorSection
        label="Surface"
        actions={<Toggle aria-label="Pin surface">Pin</Toggle>}
      >
        <ColorField label="Base color" defaultValue="#38968B" />
        <SliderField
          label="Roughness"
          unit="%"
          layout="filled"
          defaultValue={38}
        />
        <SliderField
          label="Metallic"
          unit="%"
          layout="compact"
          defaultValue={78}
        />
      </InspectorSection>
      <InspectorSection label="Lighting">
        <SliderField
          label="Exposure"
          unit=" EV"
          min={-2}
          max={2}
          step={0.5}
          defaultValue={0}
        />
        <SliderField
          label="Rotation"
          unit="°"
          layout="inline"
          max={360}
          defaultValue={90}
        />
      </InspectorSection>
    </div>
  );
}

// Deliberately rendered without a theme provider, router or Next.js runtime.
function Studio() {
  const [preference, select] = useState<ThemePreference>('system');
  const [material, setMaterial] = useState('jade');
  const [angle, rotate] = useState(-30);
  const panel = useRef<HTMLDivElement>(null);

  return (
    <div data-testid="studio" data-theme={preference} className="h-screen">
      <div className="flex items-center justify-between border-b p-2">
        <ThemeSwitcher value={preference} onValueChange={select} />
        <ThemeSwitcher
          value={preference}
          variant="toggle"
          onValueChange={select}
        />
      </div>
      <div className="grid h-[32rem] grid-cols-[16rem_minmax(0,1fr)_20rem] gap-2">
        <PresetBrowser
          options={surfaces}
          value={material}
          onValueChange={setMaterial}
        />
        <div
          data-testid="canvas"
          className="relative grid place-items-center text-sm"
        >
          {material}
          <ViewportToolbar position="top">
            <ViewportToolbarGroup>
              <Button onClick={() => rotate(0)}>Center</Button>
            </ViewportToolbarGroup>
          </ViewportToolbar>
        </div>
        <div ref={panel} data-testid="custom-portal">
          <InspectorSection
            label="Transform"
            defaultEnabled
            modified={angle !== -30}
            onReset={() => rotate(-30)}
          >
            <SliderField
              label="Angle"
              value={angle}
              onValueChange={rotate}
              precision={1}
              step={1}
              layout="filled"
              min={-90}
              max={90}
              bipolar
              snapPoints={[0]}
              defaultLocked={false}
              resetValue={-30}
              minLabel="Left"
              maxLabel="Right"
              getAriaValueText={(n) =>
                `${Math.abs(n)} degrees ${n < 0 ? 'left' : 'right'}`
              }
            />
            <ColorPaletteProvider palette={['#C6E3FF', '#EEDD55']}>
              <div className="flex items-center gap-2">
                <ColorField
                  label="Sun"
                  layout="compact"
                  defaultValue="#FDC140"
                  portalContainer={panel}
                  eyeDropper={async () => '#FFEEDD'}
                />
                <ColorField
                  label="Sky"
                  layout="compact"
                  defaultValue="#578FC3"
                  portalContainer={panel}
                />
              </div>
            </ColorPaletteProvider>
          </InspectorSection>
        </div>
      </div>
    </div>
  );
}

const examples = new Map<string, React.ReactNode>([
  ['?presets', <Presets />],
  ['?inspector', <Inspector />],
  [
    '?theme',
    <div className="flex items-center justify-center gap-4 py-6">
      <ThemeSwitcher />
      <ThemeSwitcher variant="toggle" />
    </div>,
  ],
]);

createRoot(document.querySelector('main')!).render(
  location.search === '?studio' ? (
    <Studio />
  ) : (
    <ThemeProvider defaultTheme="system">
      {examples.get(location.search) ?? <Consumer />}
    </ThemeProvider>
  )
);
