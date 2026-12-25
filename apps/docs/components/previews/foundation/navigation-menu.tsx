'use client';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@spark/registry/navigation-menu';

export default function NavigationMenuExample() {
  return (
    <NavigationMenu aria-label="Explore Spark">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Library</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="grid w-48">
              <NavigationMenuLink href="/docs">
                Getting started
              </NavigationMenuLink>
              <NavigationMenuLink href="/components">
                Components
              </NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/editor">
            Material editor
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
