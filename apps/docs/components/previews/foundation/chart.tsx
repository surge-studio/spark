'use client';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@spark/registry/chart';
import { Bar, BarChart, XAxis } from 'recharts';

const frames = [
  { name: 'A', time: 24 },
  { name: 'B', time: 38 },
  { name: 'C', time: 29 },
  { name: 'D', time: 46 },
  { name: 'E', time: 34 },
  { name: 'F', time: 27 },
];

const config = { time: { label: 'Render time (ms)', color: 'var(--primary)' } };

export default function ChartExample() {
  return (
    <ChartContainer
      config={config}
      className="h-44 w-full max-w-sm"
      role="group"
      aria-label="Render time by scene in milliseconds"
    >
      <BarChart data={frames} accessibilityLayer>
        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <Bar
          dataKey="time"
          fill="var(--color-time)"
          radius={4}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  );
}
