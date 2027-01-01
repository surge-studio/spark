'use client';

import {
  cloneElement,
  useCallback,
  type CSSProperties,
  type ReactNode,
  type ComponentPropsWithRef,
  type ReactElement,
  type Ref,
} from 'react';

import {
  createSurgeMenu,
  triggerArtwork,
  type SurgeMenuOptions,
} from './surge-menu-controller';

export type SurgeMenuProps = SurgeMenuOptions & {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Supply a native button or a component forwarding its ref to one. */
  render?: ReactElement<ComponentPropsWithRef<'button'>>;
};

function isRefCleanup(result: unknown): result is () => void {
  return typeof result === 'function';
}

// React 19 callback refs can supply their own cleanup in place of a null update.
function attachButton(
  ref: Ref<HTMLButtonElement> | undefined,
  button: HTMLButtonElement
) {
  if (!ref) {
    return;
  }

  if ('current' in ref) {
    ref.current = button;

    return () => {
      ref.current = null;
    };
  }

  const cleanup = ref(button);

  return isRefCleanup(cleanup) ? cleanup : () => ref(null);
}

export function SurgeMenu({
  current,
  align,
  label,
  trigger,
  chevron,
  panelClassName,
  children,
  render,
  className,
  style,
}: SurgeMenuProps) {
  const ref = render?.props.ref;

  const attach = useCallback(
    (button: HTMLButtonElement | null) => {
      if (!button) {
        return;
      }

      const menu = createSurgeMenu(button, {
        current,
        align,
        label,
        trigger,
        chevron,
        panelClassName,
      });

      const detach = attachButton(ref, button);

      return () => {
        menu.destroy();
        detach?.();
      };
    },
    [current, align, label, trigger, chevron, panelClassName, ref]
  );

  if (render) {
    return cloneElement(render, {
      ref: attach,
      type: render.props.type ?? 'button',
      className: [render.props.className, className].filter(Boolean).join(' '),
      style: { ...render.props.style, ...style },
      children: children ?? render.props.children,
    });
  }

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
      aria-label={label ?? (children == null ? 'Surge projects' : undefined)}
      aria-haspopup="dialog"
    >
      {children ?? (
        <span
          aria-hidden="true"
          style={{ display: 'inline-flex' }}
          dangerouslySetInnerHTML={{ __html: triggerArtwork(trigger, chevron) }}
        />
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
