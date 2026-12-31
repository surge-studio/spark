import type { PreviewModel, View } from './materials';

interface Point {
  x: number;
  y: number;
  z: number;
}

type Vertex = Point & {
  nx: number;
  ny: number;
  nz: number;
  u: number;
  v: number;
  shade: number;
};

const tau = Math.PI * 2;
const { sin, cos, sqrt, max, min } = Math;

function curve(t: number, knot: boolean): Point {
  if (!knot) {
    return { x: 2.35 * sin(t), y: 2.35 * cos(t), z: 0 };
  }

  return {
    x: sin(t) + 2 * sin(2 * t),
    y: 2 * cos(2 * t) - cos(t),
    z: -1.1 * sin(3 * t),
  };
}

// Bake ambient occlusion into the tube so shadows stay put as the camera moves.
function tube(knot: boolean, segments: number, sides: number) {
  const radius = knot ? 0.756 : 1.23;

  const centers = Array.from({ length: segments }, (_, i) =>
    curve((i * tau) / segments, knot)
  );

  const points: Vertex[] = [];

  for (let i = 0; i <= segments; i++) {
    const p = centers[i % segments];
    const a = centers[(i + segments - 1) % segments];
    const b = centers[(i + 1) % segments];
    const tx = b.x - a.x;
    const ty = b.y - a.y;
    const tz = b.z - a.z;
    const length = Math.hypot(tx, ty, tz);
    const radial = Math.hypot(tx, ty);
    const dx = tx / radial;
    const dy = ty / radial;

    for (let j = 0; j <= sides; j++) {
      const angle = (j * tau) / sides;
      const nx = dy * cos(angle) - dx * (tz / length) * sin(angle);
      const ny = -dx * cos(angle) - dy * (tz / length) * sin(angle);
      const nz = (radial / length) * sin(angle);
      const x = p.x + radius * nx;
      const y = p.y + radius * ny;
      const z = p.z + radius * nz;
      let occlusion = 0;

      for (let k = 0; k < segments; k += 6) {
        const other = centers[k];
        const ox = other.x - x;
        const oy = other.y - y;
        const oz = other.z - z;
        const facing = ox * nx + oy * ny + oz * nz;

        if (facing > 0) {
          const distance2 = ox * ox + oy * oy + oz * oz;
          occlusion += (facing * radius) / (distance2 * distance2);
        }
      }

      points.push({
        x,
        y,
        z,
        nx,
        ny,
        nz,
        shade: 1 / (1 + occlusion * 0.74),
        u: (i / segments) * (knot ? 5 : 2),
        v: j / sides,
      });
    }
  }

  return points;
}

const meshCache = new Map<PreviewModel, Vertex[]>();

// Store normals, texture coordinates and occlusion separately from the finish.
// A slider edit reuses this buffer and only shades the visible pixels.
export function project(size: number, view: View) {
  const { model, yaw, pitch } = view;
  const pitchCos = cos(pitch);
  const pitchSin = sin(pitch);
  const yawCos = cos(yaw);
  const yawSin = sin(yaw);

  function rotate(x: number, y: number, z: number) {
    const depth = yawCos * z - yawSin * x;

    return {
      x: yawCos * x + yawSin * z,
      y: pitchCos * y - pitchSin * depth,
      z: pitchSin * y + pitchCos * depth,
    };
  }

  const pixels = size * size;
  const nx = new Float32Array(pixels);
  const ny = new Float32Array(pixels);
  const u = new Float32Array(pixels);
  const v = new Float32Array(pixels);
  const shade = new Float32Array(pixels);

  if (model === 'Sphere' || model === 'Tile') {
    const sphere = model === 'Sphere';
    const inverseRadius = 2 / max(1, sphere ? size - 2 : size);

    for (let row = 0; row < size; row++) {
      const y = (size / 2 - row - 0.5) * inverseRadius;

      for (let col = 0; col < size; col++) {
        const x = (col + 0.5 - size / 2) * inverseRadius;
        const z2 = 1 - x * x - y * y;

        if (!sphere || z2 > 0) {
          const i = row * size + col;
          // Tilt the sample tile toward the softbox to make lighting edits visible.
          nx[i] = sphere ? x : -0.17;
          ny[i] = sphere ? y : 0.24;

          if (sphere) {
            const z = sqrt(z2);
            const depth = pitchCos * z - pitchSin * y;
            const longitude = (Math.atan2(x, depth) - yaw) / tau + 0.5;
            u[i] = (longitude - Math.floor(longitude)) * 3;
            const latitude = min(1, max(-1, pitchCos * y + pitchSin * z));
            v[i] = (Math.asin(latitude) / Math.PI + 0.5) * 1.5;
          } else {
            u[i] = x / 2 + 0.5;
            v[i] = y / 2 + 0.5;
          }

          shade[i] = 1;
        }
      }
    }

    return { nx, ny, u, v, shade, wrapU: sphere ? 3 : 0, wrapV: 0 };
  }

  const knot = model === 'Knot';
  const segments = 288;
  const sides = 64;
  let mesh = meshCache.get(model);

  if (!mesh) {
    mesh = tube(knot, segments, sides);
    meshCache.set(model, mesh);
  }

  const scale = (size - 2) / (knot ? 7.54 : 7.2);

  const vertices = mesh.map((p) => {
    const pos = rotate(p.x, p.y, p.z);
    const normal = rotate(p.nx, p.ny, p.nz);

    return {
      u: p.u,
      v: p.v,
      shade: p.shade,
      x: size / 2 + pos.x * scale,
      y: size / 2 - pos.y * scale,
      z: pos.z,
      nx: normal.x,
      ny: normal.y,
      nz: normal.z,
    };
  });

  const depth = new Float32Array(pixels).fill(-5);

  // Orthographic, with barycentric interpolation across the visible triangles.
  function triangle(a: Vertex, b: Vertex, c: Vertex) {
    if (a.nz < 0 && b.nz < 0 && c.nz < 0) {
      return;
    }

    const x1 = b.x - a.x;
    const y1 = b.y - a.y;
    const x2 = c.x - a.x;
    const y2 = c.y - a.y;
    const det = x1 * y2 - y1 * x2;

    if (Math.abs(det) < 1e-6) {
      return;
    }

    const left = max(0, Math.floor(min(a.x, b.x, c.x)));
    const right = min(size - 1, Math.ceil(max(a.x, b.x, c.x)));
    const top = max(0, Math.floor(min(a.y, b.y, c.y)));
    const bottom = min(size - 1, Math.ceil(max(a.y, b.y, c.y)));

    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        const r = col + 0.5 - a.x;
        const s = row + 0.5 - a.y;
        const wb = (r * y2 - s * x2) / det;
        const wc = (s * x1 - r * y1) / det;
        const wa = 1 - wb - wc;

        if (wa >= -1e-6 && wb >= -1e-6 && wc >= -1e-6) {
          const i = row * size + col;
          const z = wa * a.z + wb * b.z + wc * c.z;

          if (z >= depth[i]) {
            depth[i] = z;
            nx[i] = wa * a.nx + wb * b.nx + wc * c.nx;
            ny[i] = wa * a.ny + wb * b.ny + wc * c.ny;
            u[i] = wa * a.u + wb * b.u + wc * c.u;
            v[i] = wa * a.v + wb * b.v + wc * c.v;
            shade[i] = wa * a.shade + wb * b.shade + wc * c.shade;
          }
        }
      }
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j;
      const c = a + sides + 1;
      triangle(vertices[a], vertices[a + 1], vertices[c]);
      triangle(vertices[c], vertices[c + 1], vertices[a + 1]);
    }
  }

  return { nx, ny, u, v, shade, wrapU: knot ? 5 : 2, wrapV: 1 };
}

export type Projection = ReturnType<typeof project>;
