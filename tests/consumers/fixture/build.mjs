import { readFileSync, writeFileSync } from 'node:fs';

import tailwind from '@tailwindcss/postcss';
import { build } from 'esbuild';
import postcss from 'postcss';

await build({
  bundle: true,
  entryPoints: ['main.tsx'],
  outfile: 'app.js',
  define: { 'process.env.NODE_ENV': '"production"' },
  minify: true,
});

const result = await postcss([tailwind()]).process(
  readFileSync('styles.css', 'utf8'),
  {
    from: 'styles.css',
    to: 'app.css',
  }
);

writeFileSync('app.css', result.css);
