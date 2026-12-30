import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { artworkSource } from '../registry/default/surge-menu/artwork.mjs';

const target = resolve(
  import.meta.dirname,
  '../registry/default/surge-menu/surge-menu-artwork.ts'
);

// Both builds can run in parallel. Publish the artwork in one atomic rename.
if (!existsSync(target) || readFileSync(target, 'utf8') !== artworkSource) {
  const temp = `${target}.${process.pid}.tmp`;
  writeFileSync(temp, artworkSource);
  renameSync(temp, target);
}
