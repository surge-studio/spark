import {
  initialPresetBrowserState,
  PresetBrowser,
} from '@spark/registry/preset-browser';
import { Amphora, Cylinder, Gem, Shirt, TreePine } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

import { identical } from './history';
import { materials, type Material, type Finish } from './materials';
import { scheduleThumbnail } from './render';

export const Swatch = memo(
  ({
    material,
    finish,
    className,
    size = 192,
  }: {
    material: Material;
    finish?: Finish;
    className?: string;
    size?: number;
  }) => {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
      const el = ref.current;

      if (!el) {
        return;
      }

      return scheduleThumbnail(el, material, finish);
    }, [material, finish, size]);

    return (
      <canvas
        ref={ref}
        aria-hidden="true"
        width={size}
        height={size}
        className={cn('aspect-square shrink-0', className)}
      />
    );
  }
);

const categories = {
  Metal: <Cylinder />,
  Ceramic: <Amphora />,
  Stone: <Gem />,
  Fabric: <Shirt />,
  Wood: <TreePine />,
};

interface LibraryProps {
  selected?: Material;
  full: boolean;
  getFinish: (id: string) => Finish;
  onSelect: (material: Material) => void;
  onBrowse: () => void;
  className?: string;
}

export function Library({
  selected,
  full,
  getFinish,
  onSelect,
  onBrowse,
  className,
}: LibraryProps) {
  const [state, setState] = useState(initialPresetBrowserState);
  const grid = state.layout === 'grid';

  function select(id: string) {
    const next = materials.find((item) => item.id === id);

    if (next) {
      onSelect(next);
    }
  }

  const options = materials.map((item) => {
    const finish = getFinish(item.id);
    const edited = !identical(finish, item.finish);

    return {
      value: item.id,
      category: item.family,
      tags: item.tags,
      label: item.name,
      description: full ? (
        <>
          <span>
            {item.family}
            {edited && <span className="sr-only"> · Edited</span>}
          </span>
          {!grid && <span className="truncate">{item.tags.join(' · ')}</span>}
        </>
      ) : undefined,
      preview: (
        <>
          <Swatch
            material={item}
            finish={finish}
            size={full && grid ? 352 : 192}
            className={cn(
              'relative size-full object-contain motion-safe:transition-transform motion-safe:group-hover:scale-105',
              grid && 'size-[75%]'
            )}
          />
          {edited && (
            <span
              title="Edited"
              className={cn(
                'bg-foreground ring-background/60 absolute rounded-full ring-2',
                full && grid
                  ? 'start-3 bottom-3 size-1.5'
                  : 'start-1.5 bottom-1.5 size-1'
              )}
            />
          )}
        </>
      ),
    };
  });

  return (
    <PresetBrowser
      label="Material presets"
      itemLabel="material"
      titleId="presets-title"
      browseId="browse-presets"
      categoryIcons={categories}
      variant={full ? 'full' : 'sidebar'}
      className={cn(!full && 'library', className)}
      pickerClassName={full ? 'preset-browser' : undefined}
      state={state}
      onStateChange={setState}
      value={selected?.id}
      storageKey="spark.materials.favorites"
      options={options}
      onBrowse={onBrowse}
      {...(full ? { onActivate: select } : { onValueChange: select })}
    />
  );
}
