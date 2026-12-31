'use client';

import { CalendarIcon } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

import { Button } from './button';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

type SingleCalendar = Extract<
  React.ComponentProps<typeof Calendar>,
  { mode: 'single'; required?: false }
>;

export interface DatePickerProps {
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (value: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  calendarProps?: Omit<SingleCalendar, 'mode' | 'selected' | 'onSelect'>;
  formatDate?: (date: Date) => string;
}

function DatePicker(props: DatePickerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    placeholder = 'Pick a date',
    className,
    calendarProps,
    formatDate,
    ...triggerProps
  } = props;

  const [local, setLocal] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const controlled = 'value' in props;
  const selected = controlled ? value : local;

  const label =
    selected &&
    (formatDate
      ? formatDate(selected)
      : selected.toLocaleDateString(calendarProps?.locale?.code ?? 'en-US', {
          dateStyle: 'medium',
        }));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant="outline" type="button" />}
        className={cn(
          'min-w-40 justify-start gap-2 font-normal',
          !selected && 'text-muted-foreground',
          className
        )}
        data-slot="date-picker"
        {...triggerProps}
      >
        <CalendarIcon aria-hidden />
        {label ?? placeholder}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={props['aria-label'] ?? placeholder}
        className="w-auto p-0"
      >
        <Calendar
          autoFocus
          defaultMonth={selected}
          {...calendarProps}
          mode="single"
          selected={selected}
          onSelect={(next) => {
            if (!controlled) {
              setLocal(next);
            }

            onValueChange?.(next);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export { DatePicker };
