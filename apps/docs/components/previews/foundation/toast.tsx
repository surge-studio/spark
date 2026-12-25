'use client';

import { Button } from '@spark/registry/button';
import { Toaster, toast } from '@spark/registry/toast';

export default function ToastExample() {
  return (
    <Toaster>
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: 'Preset saved',
            description: 'Brushed steel is in your library.',
            type: 'success',
          })
        }
      >
        Show toast
      </Button>
    </Toaster>
  );
}
