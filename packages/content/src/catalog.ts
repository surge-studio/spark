import registryIndex from '@spark/registry/registry.json';

import type { PackageManagerCommands } from './components';

export const getInstallCommands = (
  slug: string,
  origin = registryIndex.homepage
): PackageManagerCommands => {
  const registryUrl = `${origin}/r/${slug}.json`;

  return {
    bun: `bunx --bun shadcn@latest add ${registryUrl}`,
    npm: `npx shadcn@latest add ${registryUrl}`,
    pnpm: `pnpm dlx shadcn@latest add ${registryUrl}`,
    yarn: `yarn dlx shadcn@latest add ${registryUrl}`,
  };
};

function searchText(value: string) {
  return value
    .toLowerCase()
    .replaceAll(/[-_\s]+/gu, '')
    .replaceAll('colour', 'color');
}

export function matchesSearch(query: string, ...terms: string[]) {
  const normalized = searchText(query);

  return terms.some((term) => searchText(term).includes(normalized));
}

export const docsNavigation = [
  { href: '/docs', title: 'Overview' },
  { href: '/components', title: 'Components' },
  { href: '/editor', title: 'Material editor' },
] as const;

const sections = [
  { id: 'studio', title: 'Studio controls', categories: ['studio'] },
  { id: 'actions', title: 'Actions', categories: ['actions'] },
  { id: 'inputs', title: 'Inputs & forms', categories: ['inputs'] },
  { id: 'layout', title: 'Layout', categories: ['layout'] },
  { id: 'navigation', title: 'Navigation', categories: ['navigation'] },
  { id: 'overlays', title: 'Overlays', categories: ['overlays'] },
  { id: 'feedback', title: 'Feedback', categories: ['feedback'] },
  { id: 'display', title: 'Data display', categories: ['display'] },
  { id: 'surge', title: 'Surge Studio', categories: ['surge'] },
  { id: 'effects', title: 'Effects', categories: ['backgrounds', 'loading'] },
  { id: 'utilities', title: 'Utilities', categories: ['theming', 'utilities'] },
] as const;

// Keep example source and prop tables out of client navigation.
const entries = registryIndex.items.map(
  ({ name: slug, title, description, categories }) => ({
    slug,
    title,
    description,
    categories,
  })
);

export const componentGroups = sections.map(({ id, title, categories }) => {
  const items = entries.filter((item) =>
    categories.some((key) => item.categories.includes(key))
  );

  if (id !== 'studio') {
    items.sort((a, b) => a.title.localeCompare(b.title, 'en'));
  }

  return { id, title, items };
});

const grouped = componentGroups.flatMap((group) => group.items);

if (
  grouped.length !== entries.length ||
  new Set(grouped).size !== entries.length
) {
  throw new Error('Each component needs exactly one section in the catalog.');
}

export const primitiveGroup = {
  id: 'primitives',
  title: 'Primitives',
  items: grouped.filter((item) => item.categories.includes('primitives')),
} as const;
