'use client';

import { Field as FormPrimitive } from '@base-ui/react/field';

export { Form } from '@base-ui/react/form';

import { cn } from '@/lib/utils';

function FormField({ className, ...props }: FormPrimitive.Root.Props) {
  return (
    <FormPrimitive.Root
      data-slot="form-field"
      className={cn('grid gap-2', className)}
      {...props}
    />
  );
}

function FormLabel({ className, ...props }: FormPrimitive.Label.Props) {
  return (
    <FormPrimitive.Label
      data-slot="form-label"
      className={cn(
        'data-invalid:text-destructive text-sm leading-none font-medium data-disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
}

function FormDescription({
  className,
  ...props
}: FormPrimitive.Description.Props) {
  return (
    <FormPrimitive.Description
      data-slot="form-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
}

function FormMessage({ className, ...props }: FormPrimitive.Error.Props) {
  return (
    <FormPrimitive.Error
      data-slot="form-message"
      role="alert"
      className={cn('text-destructive text-sm', className)}
      {...props}
    />
  );
}

const FormControl: typeof FormPrimitive.Control = FormPrimitive.Control;
const FormValidity: typeof FormPrimitive.Validity = FormPrimitive.Validity;

export {
  FormControl,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
  FormValidity,
};
