import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  hex,
  rgbHex,
  toHex,
  toHsb,
} from '../registry/default/ui/color-space.ts';

test('hex entry accepts shorthand and rejects incomplete or transparent colours', () => {
  assert.equal(hex('  abC  '), '#AABBCC');
  assert.equal(hex('#38968b'), '#38968B');

  for (const input of ['', '##FFF', '#zzz', '1', '1234', '#112233FF']) {
    assert.equal(hex(input), undefined);
  }
});

test('the hue strip matches the area corners, including red at both ends', () => {
  const hues = [
    '#FF0000',
    '#FFFF00',
    '#00FF00',
    '#00FFFF',
    '#0000FF',
    '#FF00FF',
    '#FF0000',
  ];

  for (const [index, color] of hues.entries()) {
    const end = { hue: index * 60, saturation: 100, brightness: 100 };
    assert.equal(toHex(end), color);
    assert.equal(toHex({ ...end, saturation: 0 }), '#FFFFFF');
    assert.equal(toHex({ ...end, brightness: 0 }), '#000000');
  }
});

test('grey preserves the last hue and black also preserves saturation', () => {
  const color = toHsb('#38968B');
  assert.equal(toHsb('#999999', color).hue, color.hue);
  assert.deepEqual(toHsb('#000000', color), { ...color, brightness: 0 });
  assert.equal(toHex(toHsb('#000000', color)), '#000000');
});

test('opening and restoring an sRGB value leaves its bytes untouched', () => {
  const levels = [0, 1, 2, 17, 64, 127, 128, 178, 240, 253, 254, 255];

  for (const red of levels) {
    for (const green of levels) {
      for (const blue of levels) {
        const color = rgbHex([red, green, blue]);
        assert.equal(toHex(toHsb(color)), color);
      }
    }
  }
});
