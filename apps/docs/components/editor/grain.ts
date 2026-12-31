import type { Pattern } from './materials';

const side = 512;
const count = side * side;
const mask = side - 1;
const { min, max, abs, sin, floor } = Math;

function smooth(n: number) {
  const x = min(1, max(0, n));

  return (3 - 2 * x) * x * x;
}

// Periodic noise keeps the samples local, deterministic and seamless.
function makeNoise() {
  let seed = 93;

  const table = Float32Array.from({ length: count }, () => {
    seed = (Math.imul(1_664_525, seed) + 1_013_904_223) >>> 0;

    return seed / 2_147_483_648 - 1;
  });

  const cloud = new Float32Array(count);
  const fine = new Float32Array(count);
  const lines = new Float32Array(side);

  for (let frequency = 4; frequency <= side; frequency *= 2) {
    const weight = (4 / frequency) ** 0.53;

    for (let y = 0; y < side; y++) {
      const fy = (y * frequency) / side;
      const y0 = floor(fy) * side;
      const y1 = ((floor(fy) + 1) % frequency) * side;
      const dy = smooth(fy - floor(fy));

      if (frequency >= 8) {
        lines[y] += 0.25 * (table[y0] * (1 - dy) + table[y1] * dy);
      }

      for (let x = 0; x < side; x++) {
        const fx = (x * frequency) / side;
        const x0 = floor(fx);
        const x1 = (x0 + 1) % frequency;
        const dx = smooth(fx - x0);
        const a = table[y0 + x0] * (1 - dx) + table[y0 + x1] * dx;
        const b = table[y1 + x0] * (1 - dx) + table[y1 + x1] * dx;
        const noise = a * (1 - dy) + b * dy;
        const i = y * side + x;
        cloud[i] += weight * noise;

        if (frequency >= 64) {
          fine[i] += 0.46 * noise;
        }
      }
    }
  }

  return { cloud, fine, table, lines };
}

let noise: ReturnType<typeof makeNoise> | null = null;
const maps = new Map<Pattern, Uint8ClampedArray>();

export function grain(pattern: Pattern) {
  const cached = maps.get(pattern);

  if (cached) {
    return cached;
  }

  noise ??= makeNoise();
  const { cloud, fine, table, lines } = noise;
  const data = new Uint8ClampedArray(count * 4);
  const height = new Uint8ClampedArray(count);

  for (let i = 0; i < count; i++) {
    const x = i & mask;
    const y = i >> 9;
    const speck = table[i];
    const n = cloud[i];
    const f = fine[i];
    const wave = cloud[(x * side + y + 11_754) % count];
    let mix = 0;
    let value = 1;
    let depth = f;

    switch (pattern) {
      case 'patina': {
        const edge = n + wave * 0.34 + f * 0.22;
        mix = smooth(0.55 + (edge - 0.13) * 6);
        value =
          (0.82 + wave * 0.17 + n * 0.33 + f * 0.16 + speck * 0.07) *
          (1 - 0.32 * smooth(1 - abs(edge - 0.035) * 13));
        depth = 0.8 * mix + f * (1 - 0.6 * mix) + speck * 0.22;
        break;
      }

      case 'marble': {
        const vein = abs(n + wave * 0.38);
        mix =
          0.42 * smooth(1 - vein * 3) +
          0.6 * smooth(1 - vein * 24) +
          0.21 * smooth(1 - abs(wave) * 13);
        value = 0.94 + f * 0.045 + n * 0.09;
        depth = mix * 0.4 + speck * 0.12;
        break;
      }

      case 'wood': {
        const cut = floor(y + n * 8 + wave * 12) & mask;
        const streak = lines[cut];
        mix = 0.46 + 0.31 * sin(cut * 0.295) + streak * 0.5 + wave * 0.32;
        value = 0.92 + speck * 0.08 + f * 0.07;
        depth = streak * 0.9 + speck * 0.24;
        break;
      }

      case 'weave': {
        const cross = sin(x * 0.7854) * sin(y * 0.7854);
        mix = 0.42 + cross * 0.35 + n * 0.24;
        value = 0.95 + speck * 0.1;
        depth = cross * 0.8 + speck * 0.3;
        break;
      }

      case 'brushed': {
        const scratch = lines[y];
        mix = 0.28 + scratch * 0.65;
        value = 0.95 + speck * 0.052 + scratch * 0.12;
        depth = scratch * 0.95 + speck * 0.12;
        break;
      }

      case 'glaze': {
        mix = 0.18 + n * 0.28 + f * 0.06;
        value = 0.94 + wave * 0.08 + speck * 0.02;
        depth = f * 0.24;
        break;
      }

      case 'stone': {
        mix = smooth(f + n * 0.32) * 0.42;
        value = 0.9 + f * 0.32 + speck * 0.12;
        break;
      }

      case 'clay': {
        mix = smooth(f - 0.52);
        value = 0.94 + wave * 0.05 + f * 0.1;
        depth = speck * 0.55;
      }
    }

    data[i * 4] = mix * 255;
    data[i * 4 + 1] = value * 200;
    height[i] = 128 + depth * 85;
  }

  for (let i = 0; i < count; i++) {
    const right = (i & ~mask) + ((i + 1) & mask);
    data[i * 4 + 2] = 128 + height[right] - height[i];
    data[i * 4 + 3] = 128 + height[(i + side) % count] - height[i];
  }

  maps.set(pattern, data);

  return data;
}
