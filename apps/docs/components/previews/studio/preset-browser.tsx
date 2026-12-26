'use client';

import { PresetBrowser } from '@spark/registry/preset-browser';

const skies = [
  ['Solstice', 'Sunset', 'Warm', '#56496b', '#ffa676', '#643a45'],
  ['Alpine', 'Day', 'Cool', '#43709a', '#d5e6e8', '#294759'],
  ['Mirage', 'Sunset', 'Warm', '#b96350', '#f9d698', '#623731'],
  ['Inlet', 'Day', 'Cool', '#598887', '#dbecce', '#244344'],
  ['Twilight', 'Night', 'Cool', '#322c59', '#ae95c6', '#2c2948'],
  ['Afterglow', 'Night', 'Warm', '#242438', '#d4816f', '#30283a'],
];

export default function SkyLibrary() {
  return (
    <PresetBrowser
      variant="full"
      label="Skies"
      itemLabel="sky"
      itemsLabel="skies"
      className="h-[26rem] w-full rounded-lg border"
      defaultValue="Solstice"
      storageKey="skies.favorites"
      options={skies.map(([name, category, tint, sky, horizon, rock]) => ({
        label: name,
        value: name,
        category,
        tags: [tint],
        preview: (
          <span
            className="relative block size-full overflow-hidden"
            style={{ background: `linear-gradient(${sky}, ${horizon} 75%)` }}
          >
            <span className="absolute start-[60%] top-[35%] aspect-square w-[17%] rounded-full bg-[#fff8de] shadow-[0_0_22px_#fff3c099]" />
            <span
              className="absolute inset-0 opacity-40"
              style={{
                background: rock,
                clipPath:
                  'polygon(0 53%,42% 70%,80% 55%,100% 60%,100% 100%,0 100%)',
              }}
            />
            <span
              className="absolute inset-0"
              style={{
                background: rock,
                clipPath: 'polygon(0 60%,52% 82%,100% 66%,100% 100%,0 100%)',
              }}
            />
          </span>
        ),
      }))}
    />
  );
}
