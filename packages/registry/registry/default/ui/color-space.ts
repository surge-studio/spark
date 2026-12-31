// Keep fractional channel values until the final conversion to 8-bit sRGB.
export interface Hsb {
  hue: number;
  saturation: number;
  brightness: number;
}

export function hex(input: string) {
  const digits = input.trim().replace(/^#/u, '').toUpperCase();

  if (/^[\dA-F]{3}$/u.test(digits)) {
    return `#${digits.replaceAll(/./gu, '$&$&')}`;
  }

  return /^[\dA-F]{6}$/u.test(digits) ? `#${digits}` : undefined;
}

export function channels(color: string) {
  return [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
}

export function rgbHex(values: number[]) {
  return `#${values
    .map((n) => Math.round(n).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

export function toHsb(color: string, previous?: Hsb): Hsb {
  const [red, green, blue] = channels(color);
  const high = Math.max(red, green, blue);
  const delta = high - Math.min(red, green, blue);
  // Grey has no hue. Black also has no saturation information.
  let hue = previous?.hue ?? 0;

  if (delta > 0) {
    let sector = (green - blue) / delta;

    if (high === green) {
      sector = 2 + (blue - red) / delta;
    } else if (high === blue) {
      sector = 4 + (red - green) / delta;
    }

    hue = (sector < 0 ? sector + 6 : sector) * 60;
  }

  return {
    hue,
    saturation: high === 0 ? (previous?.saturation ?? 0) : (delta / high) * 100,
    brightness: (high / 255) * 100,
  };
}

export function toHex({ hue, saturation, brightness }: Hsb) {
  const high = (brightness / 100) * 255;
  const low = high * (1 - saturation / 100);

  // Interpolate each RGB channel between the six primary and secondary hues.
  const channel = (offset: number) => {
    const phase = (hue / 60 + offset) % 6;
    const amount = Math.max(0, Math.min(1, 2 - Math.abs(phase - 3)));

    return high - amount * (high - low);
  };

  return rgbHex([channel(0), channel(4), channel(2)]);
}
