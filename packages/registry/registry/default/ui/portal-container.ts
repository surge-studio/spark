'use client';

import type { Popover } from '@base-ui/react/popover';
import { createContext, useContext } from 'react';

export type PortalContainer = Popover.Portal.Props['container'];

export const PortalContainerContext = createContext<PortalContainer>(undefined);

export function usePortalContainer(container?: PortalContainer) {
  const inherited = useContext(PortalContainerContext);

  return container === undefined ? inherited : container;
}
