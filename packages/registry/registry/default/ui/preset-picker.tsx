'use client';

import { Button } from '@base-ui/react/button';
import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { Check } from 'lucide-react';
import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface PresetOption {
  value: string;
  label: string;
  preview: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

interface PickerOptions {
  className?: string;
  label: string;
  options: readonly PresetOption[];
  /** Render an adjacent action, never an interactive child of a radio or button. */
  renderAction?: (option: PresetOption) => ReactNode;
  layout?: 'grid' | 'list';
}

type Selection = Omit<
  RadioGroup.Props<string>,
  'children' | 'className' | 'render'
> & {
  onActivate?: never;
};

interface Activation {
  /** Open a preset on click, Enter or Space. Moving focus alone never opens it. */
  onActivate: (value: string) => void;
  onValueChange?: never;
  defaultValue?: never;
  value?: string;
  disabled?: boolean;
}

export type PresetPickerProps = PickerOptions & (Selection | Activation);

export function PresetPicker({
  label,
  options,
  layout = 'grid',
  className,
  renderAction,
  ...props
}: PresetPickerProps) {
  const grid = layout === 'grid';
  const nameId = useId();

  const root = {
    'data-slot': 'preset-picker',
    'data-layout': layout,
    'aria-label': label,
    className: cn(
      'grid min-w-0',
      grid
        ? 'grid-cols-[repeat(auto-fill,minmax(min(5.5rem,100%),1fr))] gap-x-3 gap-y-4'
        : 'gap-1',
      className
    ),
  };

  const items = options.map((option, index) => {
    const { value, label: name, description, disabled, preview } = option;

    const descriptionId =
      description == null ? undefined : `${nameId}-detail-${index}`;

    const attributes = {
      'data-slot': 'preset-option',
      'aria-label': name,
      'aria-describedby': descriptionId,
      title: name,
      className: cn(
        'group text-muted-foreground hover:text-foreground focus-visible:ring-ring aria-checked:text-foreground aria-[current=true]:text-foreground relative flex min-w-0 items-center rounded-md text-[0.8125rem] outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50',
        renderAction && 'w-full',
        grid
          ? 'flex-col gap-2'
          : 'hover:bg-muted aria-checked:bg-accent aria-[current=true]:bg-accent gap-3 p-2'
      ),
    };

    const content = (
      <>
        <span
          data-slot="preset-thumbnail"
          aria-hidden="true"
          className={cn(
            'bg-muted relative flex shrink-0 items-center justify-center overflow-hidden rounded-md',
            grid
              ? 'group-aria-checked:ring-primary group-aria-[current=true]:ring-primary ring-foreground/5 group-hover:ring-foreground/30 aspect-[1.15] w-full ring-1 ring-inset group-aria-checked:ring-2 group-aria-[current=true]:ring-2'
              : 'size-11'
          )}
        >
          {preview}
        </span>
        <span
          data-slot="preset-label"
          className={cn(
            'max-w-full min-w-0 truncate',
            !grid && 'flex-1 text-start'
          )}
        >
          {name}
        </span>
        {descriptionId && (
          <span
            data-slot="preset-description"
            id={descriptionId}
            className="text-muted-foreground max-w-full truncate text-xs"
          >
            {description}
          </span>
        )}
      </>
    );

    const item = props.onActivate ? (
      <Button
        key={value}
        {...attributes}
        type="button"
        aria-current={props.value === value || undefined}
        disabled={props.disabled || disabled}
        onClick={() => props.onActivate(value)}
      >
        {content}
      </Button>
    ) : (
      <Radio.Root
        nativeButton
        render={<button type="button" />}
        key={value}
        value={value}
        disabled={disabled}
        {...attributes}
      >
        {content}
        <Radio.Indicator
          className={cn(
            'flex size-4 shrink-0 items-center justify-center',
            grid
              ? 'bg-primary text-primary-foreground absolute end-1.5 top-1.5 rounded-full'
              : 'text-primary'
          )}
        >
          <Check
            aria-hidden="true"
            className={grid ? 'size-3' : 'size-4'}
            strokeWidth={3}
          />
        </Radio.Indicator>
      </Radio.Root>
    );

    if (!renderAction) {
      return item;
    }

    return (
      <div
        key={value}
        data-slot="preset-item"
        className={cn(
          'group/preset relative min-w-0',
          !grid && 'flex items-center gap-1'
        )}
      >
        {item}
        {renderAction(option)}
      </div>
    );
  });

  if (props.onActivate) {
    return (
      <div {...root} role="group">
        {items}
      </div>
    );
  }

  return (
    <RadioGroup {...root} {...props}>
      {items}
    </RadioGroup>
  );
}
