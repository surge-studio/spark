'use client';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@spark/registry/input-group';

export default function InputGroupExample() {
  return (
    <InputGroup className="max-w-60">
      <InputGroupInput
        aria-label="Canvas width"
        inputMode="numeric"
        defaultValue="1920"
      />
      <InputGroupAddon align="inline-end">
        <InputGroupText>px</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  );
}
