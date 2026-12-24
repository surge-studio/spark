import manifest from '../../ui/package.json';
import type { PackageManagerCommands } from './components';

export const heroContent = {
  title: 'UI for creative tools',
  description:
    'Spark is Surge Studio’s React library built on shadcn/ui. Install the package or bring individual components into your project.',
} as const;

export const shadcnInitCommands: PackageManagerCommands = {
  bun: 'bunx --bun shadcn@latest init --base base --preset vega',
  npm: 'npx shadcn@latest init --base base --preset vega',
  pnpm: 'pnpm dlx shadcn@latest init --base base --preset vega',
  yarn: 'yarn dlx shadcn@latest init --base base --preset vega',
};

export const packageVersion = manifest.version;
const release = `${manifest.name}@${packageVersion}`;

export const packageInstallCommands: PackageManagerCommands = {
  bun: `bun add ${release}`,
  npm: `npm install ${release}`,
  pnpm: `pnpm add ${release}`,
  yarn: `yarn add ${release}`,
};
