'use client';

import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@spark/registry/progress';

export default function ProgressExample() {
  return (
    <Progress value={68} className="w-full max-w-64">
      <ProgressLabel>Rendering</ProgressLabel>
      <ProgressValue />
    </Progress>
  );
}
