'use client';

import { useLayoutEffect, useRef, type PointerEvent } from 'react';

// Only an intentional release commits a preview. All interruptions cancel it.
export function useFieldDrag<T>(
  disabled: boolean,
  onFinish: (data: T, cancelled: boolean) => void
) {
  const finish = useRef(onFinish);

  const active = useRef<{
    id: number;
    data: T;
    end: (cancelled: boolean) => void;
  } | null>(null);

  useLayoutEffect(() => {
    finish.current = onFinish;
  });
  useLayoutEffect(() => () => active.current?.end(true), [disabled]);

  function begin(event: PointerEvent, data: T) {
    const target = event.currentTarget;

    if (disabled || active.current || !event.isPrimary || event.button !== 0) {
      event.preventDefault();

      return false;
    }

    const id = event.pointerId;
    const view = target.ownerDocument.defaultView!;
    const listeners = new view.AbortController();

    const end = (cancelled: boolean) => {
      active.current = null;
      listeners.abort();

      if (cancelled && target.hasPointerCapture(id)) {
        target.releasePointerCapture(id);
      }

      finish.current(data, cancelled);
    };

    active.current = { id, data, end };
    target.setPointerCapture(id);
    const { signal } = listeners;
    view.addEventListener('blur', () => end(true), { signal });
    view.addEventListener(
      'keydown',
      (key) => {
        if (key.key === 'Escape') {
          key.preventDefault();
          key.stopPropagation();
          end(true);
        }
      },
      { signal, capture: true }
    );

    return true;
  }

  function cancel(event: PointerEvent) {
    if (active.current?.id === event.pointerId) {
      active.current.end(true);
    }
  }

  return {
    active,
    begin,
    handlers: {
      onPointerDownCapture(event: PointerEvent) {
        // Accept a typed edit before a new gesture reads its starting value.
        const field = event.currentTarget.ownerDocument.activeElement;

        if (
          !disabled &&
          event.isPrimary &&
          event.button === 0 &&
          field instanceof HTMLInputElement &&
          field.hasAttribute('data-field-draft')
        ) {
          field.blur();
        }
      },
      onPointerUp(event: PointerEvent) {
        if (active.current?.id === event.pointerId) {
          active.current.end(false);
        }
      },
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
    },
  };
}
