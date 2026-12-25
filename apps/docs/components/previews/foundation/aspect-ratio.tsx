'use client';

import { AspectRatio } from '@spark/registry/aspect-ratio';

export default function AspectRatioExample() {
  return (
    <div className="w-full max-w-80">
      <AspectRatio
        ratio={16 / 9}
        className="grid place-items-center overflow-hidden rounded-md bg-linear-to-b from-[#748797] via-[#c5bfba] to-[#efdaba]"
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-[#555c64] [clip-path:polygon(0_70%,27%_49%,51%_71%,80%_56%,100%_76%,100%_100%,0_100%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[#2a3036] [clip-path:polygon(0_79%,38%_67%,66%_83%,100%_65%,100%_100%,0_100%)]"
        />
        <span className="rounded bg-black/65 px-2 py-1 font-mono text-xs text-white">
          16 : 9
        </span>
      </AspectRatio>
    </div>
  );
}
