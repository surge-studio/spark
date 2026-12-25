'use client';

import { Alert, AlertDescription, AlertTitle } from '@spark/registry/alert';
import { Info } from 'lucide-react';

export default function AlertExample() {
  return (
    <Alert className="max-w-sm">
      <Info aria-hidden />
      <AlertTitle>Preview quality</AlertTitle>
      <AlertDescription>
        Exports always use the full resolution.
      </AlertDescription>
    </Alert>
  );
}
