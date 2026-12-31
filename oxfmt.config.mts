import { defineConfig } from 'oxfmt';
import ultracite from 'ultracite/oxfmt';

export default defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...ultracite.ignorePatterns,
    '.pnpm-store/**',
    '**/public/r/**',
    'qa-artifacts/**',
  ],
  singleQuote: true,
  sortPackageJson: { sortScripts: true },
  sortTailwindcss: { functions: ['clsx', 'cn'] },
});
