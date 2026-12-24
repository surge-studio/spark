import { RotateCcw } from 'lucide-react';

import { cn } from '@/lib/utils';

interface FieldResetProps {
  label: string;
  preset: string;
  disabled: boolean;
  onReset: () => void;
  className?: string;
}

// Keep the action column in place even when the field is at its preset.
export function FieldReset({
  label,
  preset,
  disabled,
  onReset,
  className,
}: FieldResetProps) {
  return (
    <button
      type="button"
      data-slot="field-reset"
      aria-label={`Reset ${label} to ${preset}`}
      title={`Reset to ${preset}`}
      disabled={disabled}
      onClick={onReset}
      className={cn(
        'text-muted-foreground focus-visible:ring-ring enabled:hover:bg-muted enabled:hover:text-foreground relative inline-flex size-9 shrink-0 items-center justify-center rounded-md outline-none focus-visible:ring-2 disabled:opacity-40 pointer-coarse:after:absolute pointer-coarse:after:-inset-1',
        className
      )}
    >
      <RotateCcw aria-hidden="true" className="size-4" />
    </button>
  );
}
