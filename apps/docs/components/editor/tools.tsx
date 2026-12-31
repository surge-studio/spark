import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@spark/registry/dialog';
import {
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@spark/registry/dropdown-menu';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@spark/registry/tooltip';
import { Keyboard } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Tool({
  label,
  children,
  className,
  ...props
}: ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            className={cn(
              'text-muted-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground relative',
              className
            )}
            {...props}
          />
        }
      >
        {children}
        <span
          aria-hidden="true"
          className="absolute size-11 pointer-fine:hidden"
        />
      </TooltipTrigger>
      <TooltipContent className="studio-theme" sideOffset={6}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export function MenuContent({
  children,
  align = 'end',
}: {
  children: ReactNode;
  align?: 'start' | 'end';
}) {
  return (
    <DropdownMenuContent
      align={align}
      sideOffset={6}
      collisionPadding={10}
      className="studio-theme min-w-40 rounded-lg [&_[role^=menuitem]]:py-2"
    >
      {children}
    </DropdownMenuContent>
  );
}

export function Choices<T extends string>({
  value,
  options,
  onChoose,
}: {
  value: T;
  options: readonly T[];
  onChoose: (value: T) => void;
}) {
  return (
    <DropdownMenuRadioGroup
      value={value}
      onValueChange={(next) => {
        const option = options.find((item) => item === next);

        if (option !== undefined) {
          onChoose(option);
        }
      }}
    >
      {options.map((option) => (
        <DropdownMenuRadioItem closeOnClick key={option} value={option}>
          {option}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
}

const shortcuts = [
  ['Undo', '⌘ or Ctrl + Z'],
  ['Redo', '⌘ or Ctrl + Shift + Z'],
  ['Orbit the focused preview', 'Arrow keys'],
  ['Reset the focused preview', 'Home'],
  ['Adjust a value', '↑ or ↓'],
  ['Move ten steps', 'Shift + ↑ or ↓'],
  ['Apply a typed value', 'Enter'],
  ['Cancel a drag, entry or mode', 'Esc'],
];

export function Shortcuts() {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Shortcuts"
            title="Shortcuts"
            className="text-muted-foreground hover:text-foreground"
          />
        }
      >
        <Keyboard className="size-4" />
      </DialogTrigger>
      <DialogContent className="studio-theme text-foreground max-h-[85dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription className="leading-6">
            Drag the preview to orbit and scroll to zoom. Use Tab to move
            between controls and arrow keys to adjust a slider. Drag a bar to
            set its value. You can also drag a label above a bar for fine steps
            or click it to type. Each material has its own undo history.
          </DialogDescription>
        </DialogHeader>
        <dl className="divide-y text-sm">
          {shortcuts.map(([action, keys]) => (
            <div
              key={action}
              className="flex items-center justify-between gap-4 py-2.5"
            >
              <dt>{action}</dt>
              <dd>
                <kbd className="border-input bg-muted text-foreground rounded-md border px-1.5 py-1 font-sans text-xs whitespace-nowrap">
                  {keys}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
