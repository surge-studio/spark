'use client';

import {
  NativeSelect,
  NativeSelectOption,
} from '@spark/registry/native-select';

export default function NativeSelectExample() {
  return (
    <NativeSelect aria-label="Image format" defaultValue="png">
      <NativeSelectOption value="png">PNG image</NativeSelectOption>
      <NativeSelectOption value="jpg">JPEG image</NativeSelectOption>
      <NativeSelectOption value="webp">WebP image</NativeSelectOption>
    </NativeSelect>
  );
}
