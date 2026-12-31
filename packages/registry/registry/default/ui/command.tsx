'use client';

import { Autocomplete as CommandPrimitive } from '@base-ui/react/autocomplete';
import { SearchIcon, CheckIcon } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './dialog';
import { InputGroup, InputGroupAddon } from './input-group';

type CommandFilter = (
  value: string,
  search: string,
  keywords?: string[]
) => number;

const CommandContext = React.createContext<{
  query: string;
  setQuery: (next: string) => void;
  filter?: CommandFilter;
} | null>(null);

function useCommand() {
  const context = React.useContext(CommandContext);

  if (!context) {
    throw new Error('Wrap command parts in a Command.');
  }

  return context;
}

function includesText(value: string, search: string, keywords: string[] = []) {
  const text = [value, ...keywords].join(' ').toLocaleLowerCase();

  return Number(
    search
      .toLocaleLowerCase()
      .split(/\s+/u)
      .every((word) => text.includes(word))
  );
}

// Inline Autocomplete handles highlighting, keyboard navigation and selection.
function Command({
  className,
  ref,
  children,
  filter = includesText,
  shouldFilter = true,
  loop = true,
  onValueChange,
  ...props
}: Omit<React.ComponentProps<'div'>, 'onSelect'> & {
  filter?: CommandFilter;
  shouldFilter?: boolean;
  loop?: boolean;
  onValueChange?: (value: string) => void;
}) {
  const [query, setQuery] = React.useState('');
  const [items, setItems] = React.useState<string[]>([]);
  const container = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => container.current!, []);
  React.useLayoutEffect(() => {
    const root = container.current!;

    // Compound items may be rendered by nested groups or asynchronously.
    // Keep Base UI's active descendant in sync with the visible options.
    function syncItems() {
      const next = Array.from(
        root.querySelectorAll<HTMLElement>('[data-command-value]'),
        (item) => item.dataset.commandValue!
      );

      setItems((previous) =>
        previous.length === next.length &&
        next.every((value, index) => previous[index] === value)
          ? previous
          : next
      );
    }

    syncItems();
    const observer = new MutationObserver(syncItems);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributeFilter: ['data-command-value'],
    });

    return () => observer.disconnect();
  }, []);

  const context = React.useMemo(
    () => ({
      query,
      setQuery,
      filter: shouldFilter ? filter : undefined,
    }),
    [query, filter, shouldFilter]
  );

  return (
    <CommandContext.Provider value={context}>
      <CommandPrimitive.Root<string>
        inline
        open
        keepHighlight
        autoHighlight="always"
        mode="none"
        filteredItems={items}
        loopFocus={loop}
        value={query}
        onItemHighlighted={(value) => onValueChange?.(value ?? '')}
      >
        <div
          ref={container}
          data-slot="command"
          className={cn(
            'bg-popover text-popover-foreground flex size-full flex-col overflow-hidden rounded-xl! p-1',
            className
          )}
          {...props}
        >
          {children}
        </div>
      </CommandPrimitive.Root>
    </CommandContext.Provider>
  );
}

function CommandDialog({
  title = 'Command Palette',
  description = 'Search for a command to run...',
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, 'children'> & {
  title?: string;
  description?: string;
  className?: string;
  showCloseButton?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          'top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0',
          className
        )}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

function CommandInput({
  className,
  value,
  onValueChange,
  onChange,
  ...props
}: Omit<CommandPrimitive.Input.Props, 'value'> & {
  value?: string;
  onValueChange?: (value: string) => void;
}) {
  const { setQuery } = useCommand();
  React.useEffect(() => {
    if (value !== undefined) {
      setQuery(value);
    }
  }, [value, setQuery]);

  return (
    <div data-slot="command-input-wrapper" className="p-1 pb-0">
      <InputGroup className="border-input/30 bg-input/30 h-8! rounded-lg! shadow-none! *:data-[slot=input-group-addon]:pl-2!">
        <CommandPrimitive.Input
          data-slot="command-input"
          aria-label="Search commands"
          onChange={(event) => {
            onChange?.(event);
            const next = event.currentTarget.value;

            if (value === undefined) {
              setQuery(next);
            }

            onValueChange?.(next);
          }}
          className={cn(
            'w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-4 shrink-0 opacity-50" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

function CommandEmpty(props: React.ComponentProps<'div'>) {
  return (
    <CommandPrimitive.Empty>
      <div
        data-slot="command-empty"
        {...props}
        className={cn('py-6 text-center text-sm', props.className)}
      />
    </CommandPrimitive.Empty>
  );
}

type ListChildren = React.ComponentProps<
  typeof CommandPrimitive.List
>['children'];

function isItemRenderer(
  children: ListChildren
): children is Exclude<ListChildren, React.ReactNode> {
  return typeof children === 'function';
}

function CommandList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  // Preserve the shadcn composition while keeping live text outside the listbox.
  let empty: React.ReactNode = null;

  const options = isItemRenderer(children)
    ? children
    : React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === CommandEmpty) {
          empty = child;

          return null;
        }

        return child;
      });

  return (
    <>
      <CommandPrimitive.List
        data-slot="command-list"
        className={cn(
          'no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto outline-none data-empty:hidden',
          className
        )}
        {...props}
      >
        {options}
      </CommandPrimitive.List>
      {empty}
    </>
  );
}

function CommandGroup({
  className,
  heading,
  children,
  ...props
}: CommandPrimitive.Group.Props & { heading?: React.ReactNode }) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        'text-foreground overflow-hidden p-1 not-has-data-[slot=command-item]:hidden',
        className
      )}
      {...props}
    >
      {heading && (
        <CommandPrimitive.GroupLabel className="text-muted-foreground px-2 py-1.5 text-xs font-medium">
          {heading}
        </CommandPrimitive.GroupLabel>
      )}
      {children}
    </CommandPrimitive.Group>
  );
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn('bg-border -mx-1 h-px w-auto', className)}
      {...props}
    />
  );
}

function CommandItem({
  className,
  children,
  value,
  keywords,
  onSelect,
  onClick,
  ...props
}: Omit<CommandPrimitive.Item.Props, 'value' | 'onSelect'> & {
  value?: string;
  keywords?: string[];
  onSelect?: (value: string) => void;
}) {
  const { query, filter } = useCommand();

  const text = React.Children.toArray(children)
    .filter((child): child is string => typeof child === 'string')
    .join(' ')
    .trim();

  const key = value ?? text;

  if (filter && query.trim() && filter(key, query.trim(), keywords) <= 0) {
    return null;
  }

  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      data-command-value={key}
      value={key}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          onSelect?.(key);
        }
      }}
      className={cn(
        "group/command-item data-highlighted:bg-muted data-highlighted:text-foreground data-highlighted:**:[svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <CheckIcon className="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
    </CommandPrimitive.Item>
  );
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        'text-muted-foreground group-data-highlighted/command-item:text-foreground ml-auto text-xs tracking-widest',
        className
      )}
      {...props}
    />
  );
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
};
