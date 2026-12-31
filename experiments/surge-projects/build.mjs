// Run with Node 24. All output stays outside the public registry.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { artworkSource, font, symbol, glyph } from './artwork.mjs';

const source = import.meta.dirname;
const out = join(source, '../../qa-artifacts/surge-switcher');
const dist = join(out, 'menu');

mkdirSync(join(source, 'generated'), { recursive: true });

writeFileSync(join(source, 'generated/artwork.ts'), artworkSource);

execFileSync(join(source, '../../node_modules/.bin/tsc'), ['-p', source], {
  stdio: 'inherit',
});

writeFileSync(
  join(dist, 'package.json'),
  JSON.stringify(
    {
      name: 'surge-menu',
      version: '0.0.0-local',
      private: true,
      type: 'module',
      exports: { '.': './surge-menu.js', './react': './react.js' },
      peerDependencies: { react: '^19.0.0' },
      peerDependenciesMeta: { react: { optional: true } },
    },
    null,
    2
  )
);

if (process.argv.includes('--preview')) {
  const { buildPreview } = await import('./preview-build.mjs');
  buildPreview({ source, out, dist, symbol, glyph, font });
}
