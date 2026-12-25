// The same file is rendered in the gallery and type-checked in both consumer apps.
export function exampleSource(source: string, packaged: boolean) {
  return packaged
    ? source.replaceAll(/@spark\/registry\/[\w-]+/gu, '@surge-studio/spark')
    : source.replaceAll('@spark/registry/', '@/components/ui/');
}
