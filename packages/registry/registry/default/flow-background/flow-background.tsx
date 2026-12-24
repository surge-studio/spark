'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

import { mountFlow } from './flow-surface';

export interface FlowBackgroundProps {
  readonly children?: ReactNode;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly backgroundClassName?: string;
}

export function FlowBackground({
  children,
  className,
  style,
  backgroundClassName,
}: FlowBackgroundProps) {
  const surface = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (surface.current && canvas.current) {
      return mountFlow(surface.current, canvas.current, setReady);
    }
  }, []);

  return (
    <div
      ref={surface}
      className={className}
      style={{ position: 'relative', isolation: 'isolate', ...style }}
    >
      <div
        aria-hidden="true"
        className={backgroundClassName}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          pointerEvents: 'none',
          overflow: 'hidden',
          borderRadius: 'inherit',
          background: 'linear-gradient(122deg, #151515, #000 60%)',
        }}
      >
        <canvas
          ref={canvas}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            opacity: ready ? 1 : 0,
          }}
        />
      </div>
      {children}
    </div>
  );
}
