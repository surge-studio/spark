'use client';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const choices = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const;

export interface ThemeSwitcherProps {
  /** Show all preferences, or toggle the current light/dark appearance in a toolbar. */
  variant?: 'segmented' | 'toggle';
  className?: string;
}

export function ThemeSwitcher({
  variant = 'segmented',
  className,
}: ThemeSwitcherProps) {
  const { theme, forcedTheme, resolvedTheme, setTheme, themes } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // The server cannot read the saved preference or the system appearance.
  const selected = mounted ? (forcedTheme ?? theme) : undefined;
  const dark =
    selected === 'dark' || (selected === 'system' && resolvedTheme === 'dark');

  if (variant === 'toggle') {
    const Icon = dark ? Moon : Sun;
    return (
      <button
        type="button"
        data-slot="theme-switcher"
        data-variant="toggle"
        aria-label="Dark mode"
        aria-pressed={dark}
        title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        disabled={Boolean(forcedTheme)}
        onClick={() => setTheme(dark ? 'light' : 'dark')}
        className={cn(
          'text-muted-foreground hover:text-foreground hover:bg-accent focus-visible:ring-ring inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50',
          className
        )}
      >
        <Icon aria-hidden="true" className="size-4" />
      </button>
    );
  }

  return (
    <RadioGroup
      data-slot="theme-switcher"
      data-variant="segmented"
      aria-label="Color theme"
      value={selected ?? ''}
      onValueChange={setTheme}
      disabled={Boolean(forcedTheme)}
      className={cn(
        'border-border bg-muted/60 text-muted-foreground inline-flex h-9 w-fit shrink-0 items-center gap-0.5 rounded-full border p-0.5 data-disabled:opacity-50',
        className
      )}
    >
      {choices.map(({ value, label, icon: Icon }) =>
        value === 'system' && !themes.includes('system') ? null : (
          <Radio.Root
            key={value}
            value={value}
            aria-label={label}
            title={value === 'system' ? 'Use system theme' : `${label} theme`}
            className="hover:text-foreground focus-visible:ring-ring data-checked:bg-background data-checked:text-foreground data-checked:ring-foreground/10 dark:data-checked:bg-foreground/15 inline-flex size-7.5 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 data-checked:shadow-sm data-checked:ring-1 data-disabled:cursor-default"
          >
            <Icon className="size-4" aria-hidden="true" />
          </Radio.Root>
        )
      )}
    </RadioGroup>
  );
}
