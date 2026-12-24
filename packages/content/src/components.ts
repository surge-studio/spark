import registryIndex from '@spark/registry/registry.json';

import { controls } from './controls';

export interface ComponentProp {
  readonly description: string;
  readonly name: string;
  readonly type: string;
}

export type PackageManager = 'bun' | 'npm' | 'pnpm' | 'yarn';

export type PackageManagerCommands = Readonly<Record<PackageManager, string>>;

export const controlNames = Object.keys(controls) as (keyof typeof controls)[];
export type ControlName = keyof typeof controls;

type RegistryItem = (typeof registryIndex.items)[number];
type RegistryComponentName = RegistryItem['name'];

export interface ComponentContent {
  readonly props: readonly ComponentProp[];
  readonly usage?: { readonly code: string; readonly note: string };
}

export interface ComponentEntry extends ComponentContent {
  readonly categories: readonly string[];
  readonly description: string;
  readonly importPath: string;
  readonly path: string;
  readonly slug: string;
  readonly title: string;
}

const componentContentBySlug: Record<RegistryComponentName, ComponentContent> =
  {
    ...controls,
    'flow-background': {
      usage: {
        code: `import { FlowBackground } from '@/components/flow-background';

<FlowBackground style={{ minHeight: 320, padding: 32, color: 'white' }}>
  <h2>Featured work</h2>
</FlowBackground>`,
        note: 'Children or an explicit height size the background. The animation pauses offscreen and respects reduced motion. A CSS gradient appears when WebGL 2 is unavailable.',
      },
      props: [
        {
          name: 'children',
          type: 'ReactNode',
          description:
            'Content displayed over the shader. Links and controls remain interactive.',
        },
        {
          name: 'className',
          type: 'string',
          description:
            'Styles the container, including its size, layout and border radius.',
        },
        {
          name: 'style',
          type: 'CSSProperties',
          description: 'Applies inline styles to the container.',
        },
        {
          name: 'backgroundClassName',
          type: 'string',
          description:
            'Styles only the decorative layer. Use invert to place dark text over a light background.',
        },
      ],
    },
    'pixel-loader': {
      usage: {
        code: '<PixelLoader variant="pulse" size={24} gridSize={6} />',
        note: 'The animated pixels are decorative. Pair them with a status message for screen readers.',
      },
      props: [
        {
          name: 'variant',
          type: "'wave' | 'pulse' | 'wipe' | 'orbit'",
          description:
            'Chooses the pixel animation pattern rendered by the loader.',
        },
        {
          name: 'size',
          type: "number | 'sm' | 'md' | 'lg'",
          description:
            'Sets the rendered loader size. Numeric values are treated as pixels.',
        },
        {
          name: 'gridSize',
          type: 'number',
          description:
            'Sets the pixel grid dimensions. Values are clamped between 3 and 9.',
        },
        {
          name: 'bloom',
          type: 'boolean',
          description: 'Adds a soft glow around each active pixel.',
        },
        {
          name: 'className',
          type: 'string',
          description:
            'Applies classes to the wrapper. Use text color utilities to set the pixel color.',
        },
      ],
    },
    'surge-logo': {
      usage: {
        code: '<SurgeLogo variant="symbol" title="Surge Studio" />',
        note: 'Add a title when the logo stands alone. Omit it beside a visible name.',
      },
      props: [
        {
          name: 'variant',
          type: "'default' | 'symbol' | 'wordmark'",
          description:
            'Chooses whether the component renders the full lockup, symbol, or wordmark.',
        },
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          description:
            'Controls the full logo layout when the default variant is used.',
        },
        {
          name: 'className',
          type: 'string',
          description: 'Applies additional classes to the rendered element.',
        },
        {
          name: 'title',
          type: 'string',
          description:
            'Provides an accessible name when the logo is used without adjacent text.',
        },
      ],
    },
  };

const assertComponentContentCoverage = () => {
  const registryItemNames = new Set(
    registryIndex.items.map((item) => item.name)
  );
  const contentSlugs = Object.keys(componentContentBySlug);
  const missingContentSlugs = [...registryItemNames].filter(
    (slug) => !componentContentBySlug[slug]
  );
  const extraContentSlugs = contentSlugs.filter(
    (slug) => !registryItemNames.has(slug)
  );

  if (missingContentSlugs.length === 0 && extraContentSlugs.length === 0) {
    return;
  }

  const issues: string[] = [];

  if (missingContentSlugs.length > 0) {
    issues.push(`missing docs metadata for: ${missingContentSlugs.join(', ')}`);
  }

  if (extraContentSlugs.length > 0) {
    issues.push(
      `unexpected docs metadata for: ${extraContentSlugs.join(', ')}`
    );
  }

  throw new Error(`Component catalog metadata mismatch: ${issues.join('; ')}`);
};

assertComponentContentCoverage();

export const getInstallCommands = (
  slug: RegistryComponentName,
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

export const componentCatalog: readonly ComponentEntry[] =
  registryIndex.items.map((item) => {
    const content = componentContentBySlug[item.name];
    const [primaryFile] = item.files;

    if (!content) {
      throw new Error(
        `Registry item "${item.name}" is missing docs metadata coverage.`
      );
    }

    if (!primaryFile) {
      throw new Error(
        `Registry item "${item.name}" does not define any files.`
      );
    }

    return {
      categories: item.categories ?? [],
      description: item.description,
      importPath:
        item.type === 'registry:ui'
          ? `@/components/ui/${item.name}`
          : `@/components/${item.name}`,
      path: primaryFile.path,
      props: content.props,
      usage: content.usage,
      slug: item.name,
      title: item.title,
    };
  });

export const docsNavigation = [
  { href: '/docs', title: 'Overview' },
  { href: '/components', title: 'Components' },
  { href: '/editor', title: 'Material editor' },
] as const;

const sections = [
  { id: 'studio', title: 'Studio controls', categories: ['studio'] },
  { id: 'primitives', title: 'Primitives', categories: ['primitives'] },
  { id: 'surge', title: 'Surge Studio', categories: ['surge'] },
  { id: 'effects', title: 'Effects', categories: ['backgrounds', 'loading'] },
  { id: 'utilities', title: 'Utilities', categories: ['theming', 'utilities'] },
] as const;
export const componentGroups = sections.map(({ id, title, categories }) => ({
  id,
  title,
  items: componentCatalog.filter((item) =>
    categories.some((key) => item.categories.includes(key))
  ),
}));

if (
  new Set(componentGroups.flatMap((group) => group.items)).size !==
  componentCatalog.length
) {
  throw new Error('Each component needs a section in the catalog.');
}

export const getComponentBySlug = (slug: string) =>
  componentCatalog.find((component) => component.slug === slug);
