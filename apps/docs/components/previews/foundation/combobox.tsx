'use client';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@spark/registry/combobox';

const materials = [
  'Anodised aluminium',
  'Brushed steel',
  'Copper',
  'Smoked glass',
  'Walnut',
];

export default function ComboboxExample() {
  return (
    <div className="w-full max-w-64">
      <Combobox items={materials}>
        <ComboboxInput
          placeholder="Find a material…"
          aria-label="Find a material"
          showClear
        />
        <ComboboxContent>
          <ComboboxEmpty>No materials found</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
