'use client';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@spark/registry/select';

const modes = ['Normal', 'Multiply', 'Overlay', 'Screen'];

export default function SelectExample() {
  return (
    <Select defaultValue="Normal">
      <SelectTrigger aria-label="Blend mode" className="w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {modes.map((mode) => (
            <SelectItem key={mode} value={mode}>
              {mode}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
