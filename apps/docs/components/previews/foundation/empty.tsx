'use client';

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@spark/registry/empty';
import { Layers } from 'lucide-react';

export default function EmptyExample() {
  return (
    <Empty className="max-w-72 gap-3 p-2 md:p-2">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Layers />
        </EmptyMedia>
        <EmptyTitle>No saved presets</EmptyTitle>
        <EmptyDescription>
          Save a finish in the material editor to reuse it here.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <a
          href="/editor"
          className="text-sm font-medium underline underline-offset-4"
        >
          Open editor
        </a>
      </EmptyContent>
    </Empty>
  );
}
