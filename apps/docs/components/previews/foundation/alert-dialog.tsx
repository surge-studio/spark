'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@spark/registry/alert-dialog';
import { Button } from '@spark/registry/button';
import { useState } from 'react';

export default function AlertDialogExample() {
  const [open, setOpen] = useState(false);
  const [cleared, setCleared] = useState(false);

  if (cleared) {
    return (
      <Button variant="outline" onClick={() => setCleared(false)}>
        Restore sample
      </Button>
    );
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        Clear history
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Clear edit history?</AlertDialogTitle>
          <AlertDialogDescription>
            Previous steps will be removed from this sample.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              setOpen(false);
              setCleared(true);
            }}
          >
            Clear history
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
