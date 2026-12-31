'use client';

import { useLayoutEffect, useRef, useState } from 'react';

export function useStudioSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    function resize() {
      if (!node?.clientWidth) {
        return;
      }

      const width = node.clientWidth;
      const height = node.clientHeight;
      setSize((previous) =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height }
      );
    }

    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();

    return () => observer.disconnect();
  }, []);

  return { ref, ...size };
}
