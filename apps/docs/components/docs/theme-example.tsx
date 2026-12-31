'use client';

import { ColorField } from '@spark/registry/color-field';
import { SliderField } from '@spark/registry/slider-field';
import { useState, type CSSProperties } from 'react';

import { ExampleCode } from './installation';

const neutral = '#FAFAFA';
const swatches = [neutral, '#83DFCF', '#93C5FD', '#C4B5FD', '#FCA5A5'];

// Pick the higher-contrast text colour for a solid primary button.
function foreground(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;

    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;

  return (luminance + 0.05) ** 2 > 1.05 * 0.05 ? '#000' : '#FFF';
}

export function ThemeExample() {
  const [primary, setPrimary] = useState(neutral);

  const vars: CSSProperties & Record<`--${string}`, string> = {
    '--primary': primary,
    '--primary-foreground': foreground(primary),
    '--ring': 'var(--primary)',
  };

  const css = Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join('\n');

  return (
    <div
      role="group"
      aria-label="Theme preview"
      className="grid grid-cols-1 gap-3 md:grid-cols-2"
    >
      <div
        style={vars}
        className="dark bg-card text-card-foreground grid content-center gap-4 rounded-lg border p-4"
      >
        <ColorField
          label="Primary"
          value={primary}
          resetValue={neutral}
          onValueChange={setPrimary}
          palette={swatches}
          popoverClassName="dark"
        />
        <SliderField label="Intensity" defaultValue={64} unit="%" />
      </div>
      <ExampleCode
        key={primary}
        label="Copy CSS"
        code={`.my-tool.dark {\n${css}\n}`}
      />
    </div>
  );
}
