'use client';

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@spark/registry/drawer';
import { useState } from 'react';

export default function DrawerExample() {
  const [size, setSize] = useState('2K');

  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger className="h-9 rounded-md border px-3 text-sm font-medium">
        Resolution · {size}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Export resolution</DrawerTitle>
          <DrawerDescription>
            Choose a size for the texture maps.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="mx-auto w-full max-w-sm">
          {['1K', '2K', '4K'].map((value) => (
            <DrawerClose
              key={value}
              className="hover:bg-muted h-10 rounded-md border text-sm font-medium"
              onClick={() => setSize(value)}
            >
              {value}
            </DrawerClose>
          ))}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
