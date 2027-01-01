// The same file is rendered in the gallery and type-checked in both consumer apps.
export function exampleSource(source: string, packaged: boolean) {
  return packaged
    ? source.replaceAll(/@spark\/registry\/[\w-]+/gu, '@surge-studio/spark')
    : source.replaceAll('@spark/registry/', '@/components/ui/');
}

export function menuLogoExample(packaged: boolean) {
  const imports = packaged
    ? "import { SurgeLogo, SurgeMenu } from '@surge-studio/spark';"
    : `import { SurgeLogo } from '@/components/surge-logo';
import { SurgeMenu } from '@/components/surge-menu';`;

  return `${imports}

<SurgeMenu label="Surge projects">
  <SurgeLogo variant="symbol" className="w-5" />
</SurgeMenu>`;
}
