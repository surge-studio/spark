'use client';

import { useCallback, type CSSProperties, type ReactNode } from 'react';

import { grid } from './surge-menu-artwork';
import {
  createSurgeMenu,
  type SurgeMenuOptions,
} from './surge-menu-controller';

export type SurgeMenuProps = SurgeMenuOptions & {
  /** Replace the 24 px grid with a logo, text or other non-interactive content. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function SurgeMenu({
  current,
  align,
  label,
  panelClassName,
  children,
  className,
  style,
}: SurgeMenuProps) {
  const showGrid =
    children == null ||
    children === false ||
    children === true ||
    children === '';

  const buttonLabel = label ?? (showGrid ? 'Surge projects' : undefined);

  const attach = useCallback(
    (button: HTMLButtonElement | null) => {
      if (button) {
        return createSurgeMenu(button, {
          current,
          align,
          label: buttonLabel,
          panelClassName,
        }).destroy;
      }
    },
    [current, align, buttonLabel, panelClassName]
  );

  return (
    <button
      type="button"
      ref={attach}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 40,
        minWidth: 40,
        padding: 0,
        border: 0,
        color: 'inherit',
        background: 'transparent',
        cursor: 'pointer',
        font: 'inherit',
        ...style,
      }}
      aria-label={buttonLabel}
      aria-haspopup="dialog"
    >
      {showGrid ? (
        <span
          aria-hidden="true"
          style={{ display: 'inline-flex' }}
          dangerouslySetInnerHTML={{ __html: grid }}
        />
      ) : (
        // Keep a React-owned node even when a custom component initially renders null.
        <span style={{ display: 'contents' }}>{children}</span>
      )}
    </button>
  );
}

export {
  createSurgeMenu,
  type ProjectId,
  type SurgeMenuController,
  type SurgeMenuOptions,
} from './surge-menu-controller';
