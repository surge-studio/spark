import { project } from './geometry';
import {
  defaultView,
  type Finish,
  type Material,
  type View,
} from './materials';
import { shadeSurface } from './shade';

interface Scene {
  view: View;
  material: Material;
  finish: Finish;
}

interface Cache {
  key: string;
  projection: ReturnType<typeof project>;
  image: ImageData;
}

export function renderer() {
  let cache: Cache | null = null;

  return (canvas: HTMLCanvasElement, size: number, scene: Scene) => {
    const { view } = scene;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return;
    }

    const key = [size, view.model, view.yaw, view.pitch].join('/');

    if (cache?.key !== key) {
      cache = {
        key,
        projection: project(size, view),
        image: ctx.createImageData(size, size),
      };
    }

    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
    }

    shadeSurface(cache.image.data, cache.projection, scene);
    ctx.putImageData(cache.image, 0, 0);
  };
}

const thumb = renderer();

// Keep one rendered swatch per preset as the user filters and moves between views.
const previews = new WeakMap<
  Material,
  { finish: Finish; canvas: HTMLCanvasElement }
>();

// Yield between frames so search and selection can interrupt initial shading.
const pending = new Set<() => void>();
let frame: number | null = null;

function paintThumbnails() {
  const start = performance.now();

  for (const draw of pending) {
    pending.delete(draw);
    draw();

    if (performance.now() - start >= 8) {
      break;
    }
  }

  frame = pending.size ? requestAnimationFrame(paintThumbnails) : null;
}

export function scheduleThumbnail(
  canvas: HTMLCanvasElement,
  material: Material,
  finish = material.finish
) {
  const draw = () => thumbnail(canvas, material, finish);
  pending.add(draw);
  frame ??= requestAnimationFrame(paintThumbnails);

  return () => {
    pending.delete(draw);

    if (!pending.size && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  };
}

function thumbnail(
  canvas: HTMLCanvasElement,
  material: Material,
  finish: Finish
) {
  let cached = previews.get(material);

  if (
    !cached ||
    cached.finish !== finish ||
    cached.canvas.width < canvas.width
  ) {
    const source = document.createElement('canvas');
    thumb(source, canvas.width, {
      view: { ...defaultView, model: 'Sphere', pitch: 0, yaw: 0 },
      material,
      finish,
    });
    cached = { finish, canvas: source };
    previews.set(material, cached);
  }

  const context = canvas.getContext('2d');
  context?.clearRect(0, 0, canvas.width, canvas.height);
  context?.drawImage(cached.canvas, 0, 0, canvas.width, canvas.height);
}

export function download(scene: Scene, format: 'json' | 'png') {
  const { material, finish, view } = scene;
  const link = document.createElement('a');
  link.download = `${material.id}-${view.model.toLowerCase()}.${format}`;

  const save = (file: Blob) => {
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  if (format === 'json') {
    // Keep the field name used by existing settings files.
    const modelKey = 'shape';
    const { model, ...camera } = view;

    const settings = {
      preset: material.id,
      finish,
      view: { [modelKey]: model, ...camera },
    };

    save(
      new Blob([JSON.stringify(settings, null, 2)], {
        type: 'application/json',
      })
    );
  } else {
    const canvas = document.createElement('canvas');
    renderer()(canvas, 1536, scene);
    canvas.toBlob((file) => {
      if (file) {
        save(file);
      }
    });
  }
}
