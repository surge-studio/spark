'use client';

import { Button } from '@spark/registry/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@spark/registry/sheet';
import { useState } from 'react';

export default function SheetExample() {
  const [shadows, setShadows] = useState(true);

  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>
        View settings
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>View settings</SheetTitle>
          <SheetDescription>Adjust the canvas preview.</SheetDescription>
        </SheetHeader>
        <label className="flex items-center gap-2 px-4 text-sm">
          <input
            className="accent-primary"
            type="checkbox"
            checked={shadows}
            onChange={(event) => setShadows(event.target.checked)}
          />
          Contact shadows
        </label>
        <SheetFooter>
          <SheetClose render={<Button />}>Done</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
