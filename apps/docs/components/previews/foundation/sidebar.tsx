'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@spark/registry/sidebar';
import { Box, Layers, Sun } from 'lucide-react';
import { useState } from 'react';

const panels = [
  { name: 'Scene', icon: Box },
  { name: 'Layers', icon: Layers },
  { name: 'Lighting', icon: Sun },
];

export default function SidebarExample() {
  const [active, setActive] = useState('Scene');

  return (
    <SidebarProvider
      keyboardShortcut={false}
      persist={false}
      className="min-h-0 w-full max-w-64 overflow-hidden rounded-lg border"
    >
      <Sidebar collapsible="none" className="w-full">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              {panels.map(({ name, icon: Icon }) => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton
                    isActive={name === active}
                    aria-pressed={name === active}
                    onClick={() => setActive(name)}
                  >
                    <Icon />
                    {name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}
