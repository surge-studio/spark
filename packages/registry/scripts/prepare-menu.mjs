import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { format } from 'oxfmt';

import formatConfig from '../../../oxfmt.config.mts';
import { artworkSource } from '../registry/default/surge-menu/artwork.mjs';

const target = resolve(
  import.meta.dirname,
  '../registry/default/surge-menu/surge-menu-artwork.ts'
);

const { code, errors } = await format(target, artworkSource, formatConfig);

if (errors.length) {
  throw new Error(`Could not format SurgeMenu artwork: ${errors[0].message}`);
}

// Both builds can run in parallel. Publish the artwork in one atomic rename.
if (!existsSync(target) || readFileSync(target, 'utf8') !== code) {
  const temp = `${target}.${process.pid}.tmp`;
  writeFileSync(temp, code);
  renameSync(temp, target);
}
