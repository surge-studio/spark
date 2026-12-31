import { createFlowRenderer, type FlowPoint } from './flow-renderer';

export function mountFlow(
  surface: HTMLElement,
  canvas: HTMLCanvasElement,
  setReady: (ready: boolean) => void
) {
  const motion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
  let renderer: ReturnType<typeof createFlowRenderer> = null;
  let visible = false;
  let frame = 0;
  let lastFrame = 0;
  let sceneFrame = 0;
  let pointer: FlowPoint = [0.5, 0.5];
  let previous: FlowPoint | null = null;

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    previous = null;
  };

  const paint = (now: number) => {
    if (!renderer) {
      return;
    }

    frame = requestAnimationFrame(paint);

    if (lastFrame && now - lastFrame < 1000 / 60 - 1) {
      return;
    }

    lastFrame = now;
    sceneFrame++;
    renderer.draw(sceneFrame, previous ?? pointer, pointer);
    previous = pointer;
  };

  const schedule = () => {
    if (document.hidden || !visible || !renderer || motion.matches) {
      stop();
    } else if (!frame) {
      frame = requestAnimationFrame(paint);
    }
  };

  const release = () => {
    stop();
    renderer?.dispose();
    renderer = null;
    setReady(false);
  };

  const configure = () => {
    stop();
    renderer?.dispose();
    renderer = createFlowRenderer(canvas);
    renderer?.draw(sceneFrame, pointer, pointer);
    setReady(Boolean(renderer));
    schedule();
  };

  const onLoss = (event: Event) => {
    event.preventDefault();
    release();
  };

  const onPointer = (event: PointerEvent) => {
    if (!event.isPrimary || motion.matches || !renderer) {
      return;
    }

    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) {
      return;
    }

    pointer = [
      (event.clientX - rect.left) / rect.width,
      1 - (event.clientY - rect.top) / rect.height,
    ];
  };

  const onEnter = (event: PointerEvent) => {
    onPointer(event);
    previous = pointer;
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });

  const resize = new ResizeObserver(() => {
    try {
      renderer?.resize();
      renderer?.draw(sceneFrame, pointer, pointer);
    } catch {
      release();
    }
  });

  configure();
  observer.observe(surface);
  resize.observe(canvas);
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);
  canvas.addEventListener('webglcontextlost', onLoss);
  canvas.addEventListener('webglcontextrestored', configure);
  surface.addEventListener('pointerenter', onEnter);
  surface.addEventListener('pointermove', onPointer);
  surface.addEventListener('pointerdown', onEnter);

  return () => {
    stop();
    observer.disconnect();
    resize.disconnect();
    document.removeEventListener('visibilitychange', schedule);
    motion.removeEventListener('change', schedule);
    canvas.removeEventListener('webglcontextlost', onLoss);
    canvas.removeEventListener('webglcontextrestored', configure);
    surface.removeEventListener('pointerenter', onEnter);
    surface.removeEventListener('pointermove', onPointer);
    surface.removeEventListener('pointerdown', onEnter);
    renderer?.dispose();
  };
}
