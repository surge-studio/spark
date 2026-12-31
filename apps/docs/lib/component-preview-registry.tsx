import {
  componentCatalog,
  controlNames,
  foundationNames,
} from '@spark/content/components';
import type { ComponentType } from 'react';

import { ControlPreview } from '@/components/previews/controls';
import { FlowBackgroundPreview } from '@/components/previews/flow-background-preview';
import { FoundationPreview } from '@/components/previews/foundation';
import { PixelLoaderPreview } from '@/components/previews/pixel-loader-preview';
import { SurgeLogoPreview } from '@/components/previews/surge-logo-preview';

interface ComponentPreviewRegistryEntry {
  readonly Preview: ComponentType;
}

const componentPreviewRegistry = new Map<string, ComponentPreviewRegistryEntry>(
  [
    ['flow-background', { Preview: FlowBackgroundPreview }],
    ['pixel-loader', { Preview: PixelLoaderPreview }],
    ['surge-logo', { Preview: SurgeLogoPreview }],
  ]
);

for (const name of controlNames) {
  componentPreviewRegistry.set(name, {
    Preview: () => <ControlPreview name={name} />,
  });
}

for (const name of foundationNames) {
  componentPreviewRegistry.set(name, {
    Preview: () => <FoundationPreview name={name} />,
  });
}

const assertComponentPreviewCoverage = () => {
  const componentSlugs = new Set(
    componentCatalog.map((component) => component.slug)
  );

  const previewSlugs = [...componentPreviewRegistry.keys()];

  const missingPreviewSlugs = [...componentSlugs].filter(
    (slug) => !componentPreviewRegistry.has(slug)
  );

  const extraPreviewSlugs = previewSlugs.filter(
    (slug) => !componentSlugs.has(slug)
  );

  if (missingPreviewSlugs.length === 0 && extraPreviewSlugs.length === 0) {
    return;
  }

  const issues: string[] = [];

  if (missingPreviewSlugs.length > 0) {
    issues.push(`missing previews for: ${missingPreviewSlugs.join(', ')}`);
  }

  if (extraPreviewSlugs.length > 0) {
    issues.push(`unexpected previews for: ${extraPreviewSlugs.join(', ')}`);
  }

  throw new Error(`Component preview registry mismatch: ${issues.join('; ')}`);
};

assertComponentPreviewCoverage();

export const getComponentPreviewBySlug = (slug: string) => {
  const previewEntry = componentPreviewRegistry.get(slug);

  if (!previewEntry) {
    throw new Error(`Missing preview registry entry for "${slug}".`);
  }

  return previewEntry;
};
