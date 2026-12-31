'use client';

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from '@spark/registry/menubar';
import { useState } from 'react';

export default function MenubarExample() {
  const [zoom, setZoom] = useState(100);
  const [grid, setGrid] = useState(true);

  return (
    <div className="grid justify-items-center gap-3">
      <Menubar aria-label="View options">
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked={grid} onCheckedChange={setGrid}>
              Show grid
            </MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Zoom</MenubarTrigger>
          <MenubarContent>
            {[50, 100, 200].map((level) => (
              <MenubarItem key={level} onClick={() => setZoom(level)}>
                {level}%
              </MenubarItem>
            ))}
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <span role="status" className="text-muted-foreground text-xs">
        {zoom}% · Grid {grid ? 'on' : 'off'}
      </span>
    </div>
  );
}
