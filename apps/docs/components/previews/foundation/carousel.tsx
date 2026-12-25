'use client';

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@spark/registry/carousel';

const finishes = [
  { name: 'Copper', shade: 'from-[#c48c6b] to-[#643c2d]' },
  { name: 'Graphite', shade: 'from-[#868c94] to-[#262930]' },
  { name: 'Sage', shade: 'from-[#92a796] to-[#465849]' },
];

export default function CarouselExample() {
  return (
    <Carousel className="w-full max-w-80 px-10" aria-label="Material finishes">
      <CarouselContent>
        {finishes.map(({ name, shade }) => (
          <CarouselItem key={name}>
            <div
              className={`flex h-36 items-end rounded-md bg-linear-to-br p-3 ${shade}`}
            >
              <span className="rounded-sm bg-black/55 px-2 py-1 text-xs font-medium text-white">
                {name}
              </span>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="left-0" />
      <CarouselNext className="right-0" />
    </Carousel>
  );
}
