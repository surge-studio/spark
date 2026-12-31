import type { Projection } from './geometry';
import { grain } from './grain';
import type { Finish, Material } from './materials';

const { min, max, sqrt, cos, sin, abs, floor } = Math;
const lookupSize = 192;
const last = lookupSize - 1;

function smooth(x: number) {
  const t = min(max(0, x), 1);

  return t * t * (3 - 2 * t);
}

// Cache studio lighting by normal direction so each pixel needs one lookup.
function studio(roughness: number, metallic: number) {
  const light = new Float32Array(lookupSize * lookupSize * 2);
  const soft = 0.025 + roughness ** 1.55;
  const shine = 1 - roughness * 0.84;

  for (let row = 0; row < lookupSize; row++) {
    for (let col = 0; col < lookupSize; col++) {
      const x = (col * 2) / last - 1;
      const y = (row * 2) / last - 1;
      const z = sqrt(max(0, 1 - x * x - y * y));
      const rx = x * 2 * z;
      const ry = y * 2 * z;
      const rz = z * 2 * z - 1;
      const dot = max(0, 0.14 - x * 0.52 + y * 0.68 + z * 0.4);
      const diffuse = 0.22 + 0.78 * dot + 0.11 * y;
      const top = smooth(0.52 + (ry + rz * 0.19 - rx * 0.29 - 0.56) / soft);

      const strip =
        smooth(0.48 + (0.22 - abs(ry + rz * 0.18 + rx * 0.22 - 0.12)) / soft) *
        smooth(0.48 + (-rx - 0.5) / soft);

      const right =
        smooth(0.5 + (rx - 0.69) / soft) *
        smooth(0.5 + (0.56 - abs(ry - 0.12)) / soft);

      const reflected =
        0.115 +
        0.16 * ry +
        0.93 * top +
        0.91 * strip +
        0.64 * right +
        0.35 * smooth(0.48 + (-ry - 0.78) / soft);

      const key = max(0, -x * 0.34 + y * 0.48 + z * 0.809) ** (13 / soft);
      const back = max(0, x * 0.68 + y * 0.62 + z * 0.4) ** (8 / soft);
      const rim = max(0, 1 - z) ** 3;
      const i = (row * lookupSize + col) * 2;
      light[i] =
        diffuse * (1 - metallic * 0.48) +
        metallic * (reflected * 0.72 + shine * 0.52 * key);
      light[i + 1] =
        255 *
          shine *
          (0.09 * top + 0.25 * strip + 0.19 * right + key * 0.65 + back * 0.6) +
        rim * (56 + 66 * shine);
    }
  }

  return light;
}

// Keep one lighting table per comparison layer while texture or camera values change.
const lighting = new Map<number, Float32Array>();

function lightTable(roughness: number, metallic: number) {
  const key = roughness * 101 + metallic;
  const cached = lighting.get(key);

  if (cached) {
    return cached;
  }

  const table = studio(roughness / 100, metallic / 100);

  if (lighting.size >= 2) {
    lighting.delete(lighting.keys().next().value!);
  }

  lighting.set(key, table);

  return table;
}

function rgb(hex: string) {
  const n = Number.parseInt(hex.slice(1), 16);

  return [n >> 16, (n >> 8) & 255, n & 255];
}

export function shadeSurface(
  target: Uint8ClampedArray,
  geometry: Projection,
  { material, finish }: { material: Material; finish: Finish }
) {
  const map = grain(material.pattern);
  const { nx, ny, u, v, shade } = geometry;

  const { color, metallic, rotation, roughness, exposure, relief, scale } =
    finish;

  const light = lightTable(roughness, metallic);
  const xPeriod = geometry.wrapU * scale;
  const yPeriod = geometry.wrapV * scale;
  const seamX = Number.isInteger(xPeriod) ? Infinity : xPeriod;
  const seamY = Number.isInteger(yPeriod) ? Infinity : yPeriod;
  const angle = (rotation * Math.PI) / 180;
  const c = cos(angle);
  const s = sin(angle);
  const gain = 2 ** (exposure / 2);
  const [r, g, b] = rgb(color);
  const [r2, g2, b2] = rgb(material.fleck);
  const patina = material.pattern === 'patina';

  for (let i = 0; i < nx.length; i++) {
    const ambient = shade[i];

    if (ambient) {
      const px = u[i] * scale;
      const py = v[i] * scale;
      const x = floor(px * 512) & 511;
      const y = floor(py * 512) & 511;
      const j = (y * 512 + x) * 4;
      let f = map[j];
      let value = map[j + 1];
      let du = map[j + 2];
      let dv = map[j + 3];

      // At fractional scales, fade into the first texels before the UVs wrap.
      if (px > seamX - 0.1 || py > seamY - 0.1) {
        const left = floor((px - xPeriod) * 512) & 511;
        const top = floor((py - yPeriod) * 512) & 511;
        const fadeX = smooth(1 - (seamX - px) * 10);
        const fadeY = smooth(1 - (seamY - py) * 10);

        const blend = (channel: number) =>
          (1 - fadeY) *
            ((1 - fadeX) * map[j + channel] +
              fadeX * map[(y * 512 + left) * 4 + channel]) +
          fadeY *
            ((1 - fadeX) * map[(top * 512 + x) * 4 + channel] +
              fadeX * map[(top * 512 + left) * 4 + channel]);

        f = blend(0);
        value = blend(1);
        du = blend(2);
        dv = blend(3);
      }

      f /= 255;
      value /= 200;

      const bump =
        (relief / 29_000) * (0.12 + (1 - nx[i] * nx[i] - ny[i] * ny[i]) * 0.88);

      const a = nx[i] + (du - 128) * bump;
      const d = ny[i] + (dv - 128) * bump;

      const col = min(
        last,
        max(0, Math.round((c * a - s * d + 1) * 0.5 * last))
      );

      const row = min(
        last,
        max(0, Math.round((s * a + c * d + 1) * 0.5 * last))
      );

      const k = (row * lookupSize + col) * 2;
      const diffuse = light[k] * value * gain * ambient;

      const specular =
        light[k + 1] * gain * ambient * (patina ? 0.44 + 0.76 * f : 1);

      target[i * 4] = (r + (r2 - r) * f) * diffuse + specular;
      target[i * 4 + 1] = (g + (g2 - g) * f) * diffuse + specular;
      target[i * 4 + 2] = (b + (b2 - b) * f) * diffuse + specular;
      target[i * 4 + 3] = 255;
    }
  }
}
