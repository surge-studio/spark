import { ColorField, ColorPaletteProvider } from '@spark/registry/color-field';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuLabel,
} from '@spark/registry/dropdown-menu';
import { InspectorSection } from '@spark/registry/inspector-section';
import { SliderField } from '@spark/registry/slider-field';
import { CircleDot, Grid3X3, RotateCcw, Settings2, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { identical, type Edit } from './history';
import { Swatch } from './library';
import type { Finish, Material } from './materials';
import { Choices, MenuContent, Tool } from './tools';

const sliderStyles = ['Standard', 'Filled', 'Compact'] as const;

export type SliderStyle = (typeof sliderStyles)[number];

const layouts = {
  Standard: 'stacked',
  Filled: 'filled',
  Compact: 'compact',
} as const;

const palette = [
  '#38968B',
  '#B16C45',
  '#E9C781',
  '#355CCC',
  '#B7BDCA',
  '#2C292D',
];

type Property = Exclude<keyof Finish, 'color'>;

const properties = {
  roughness: { label: 'Roughness', unit: '%' },
  metallic: { label: 'Metallic', unit: '%' },
  relief: { label: 'Relief', unit: '%' },
  scale: { label: 'Scale', unit: '×', min: 0.25, max: 4, step: 0.05 },
  rotation: {
    label: 'Rotation',
    unit: '°',
    min: -180,
    max: 180,
    bipolar: true,
    snapPoints: [-90, 0, 90],
    snapThreshold: 3,
  },
  exposure: {
    label: 'Exposure',
    unit: ' EV',
    min: -2,
    max: 2,
    step: 0.1,
    bipolar: true,
  },
};

export function Inspector({
  material,
  sliderStyle,
  onSliderStyleChange,
  finish,
  saved,
  dispatch,
  className,
}: {
  material: Material;
  sliderStyle: SliderStyle;
  onSliderStyleChange: (style: SliderStyle) => void;
  finish: Finish;
  saved: Finish;
  dispatch: (action: Edit) => void;
  className?: string;
}) {
  const edited = !identical(finish, material.finish);

  function section(key: string, keys: (keyof Finish)[]) {
    return {
      storageKey: `spark.materials.sections.${key}`,
      modified: keys.some((name) => finish[name] !== material.finish[name]),
      onReset: () =>
        dispatch({
          type: 'commit',
          values: Object.fromEntries(
            keys.map((name) => [name, material.finish[name]])
          ),
        }),
    };
  }

  const field = (name: Property) => (
    <SliderField
      {...properties[name]}
      name={name}
      layout={layouts[sliderStyle]}
      ticks={sliderStyle === 'Filled' && name === 'exposure'}
      value={finish[name]}
      resetValue={material.finish[name]}
      onValueChange={(number) =>
        dispatch({ type: 'preview', values: { [name]: number } })
      }
      onValueCommit={(number) =>
        dispatch({ type: 'commit', values: { [name]: number } })
      }
    />
  );

  return (
    <aside
      aria-label="Inspector"
      className={cn('min-h-0 min-w-0 overflow-y-auto border-l', className)}
    >
      <div
        data-slot="material-header"
        className="flex items-center gap-3 px-5 py-4"
      >
        <Swatch material={material} finish={saved} className="size-11" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="text-base font-semibold">{material.name}</h2>
          <div className="text-muted-foreground text-[0.8125rem]">
            {material.family}
            {edited && ' · Edited'}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                size="icon"
                variant="ghost"
                aria-label="Slider style"
                title="Slider style"
                className="text-muted-foreground -me-1"
              />
            }
          >
            <Settings2 />
          </DropdownMenuTrigger>
          <MenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Slider style</DropdownMenuLabel>
              <Choices
                value={sliderStyle}
                options={sliderStyles}
                onChoose={onSliderStyleChange}
              />
            </DropdownMenuGroup>
          </MenuContent>
        </DropdownMenu>
        <Tool
          label="Reset all properties"
          size="icon"
          disabled={!edited}
          onClick={() => dispatch({ type: 'reset' })}
        >
          <RotateCcw />
        </Tool>
      </div>
      <InspectorSection
        {...section('surface', ['color', 'roughness', 'metallic'])}
        label="Surface"
        icon={<CircleDot />}
      >
        <ColorPaletteProvider
          palette={palette}
          storageKey="spark.materials.recent-colors"
        >
          <ColorField
            eyeDropper
            label="Base color"
            value={finish.color}
            resetValue={material.finish.color}
            popoverClassName="studio-theme"
            onValueChange={(color) =>
              dispatch({ type: 'preview', values: { color } })
            }
            onValueCommit={(color) =>
              dispatch({ type: 'commit', values: { color } })
            }
          />
        </ColorPaletteProvider>
        {field('roughness')}
        {field('metallic')}
      </InspectorSection>
      <InspectorSection
        {...section('texture', ['scale', 'relief'])}
        label="Texture"
        icon={<Grid3X3 />}
      >
        {field('scale')}
        {field('relief')}
      </InspectorSection>
      <InspectorSection
        {...section('lighting', ['rotation', 'exposure'])}
        label="Lighting"
        icon={<Sun />}
      >
        {field('rotation')}
        {field('exposure')}
      </InspectorSection>
    </aside>
  );
}
