import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';

import { format } from 'oxfmt';

import { artworkSource } from '../../../experiments/surge-projects/artwork.mjs';
import formatConfig from '../../../oxfmt.config.mts';

const source = resolve(
  import.meta.dirname,
  '../../../experiments/surge-projects'
);

const destination = resolve(
  import.meta.dirname,
  '../registry/default/surge-menu'
);

// The standalone project switcher remains the source for both the DOM and
// React entry points. A shadcn installation places its files side by side.
async function stage(file, sourceText) {
  const target = join(destination, file);
  const { code, errors } = await format(target, sourceText, formatConfig);

  if (errors.length) {
    throw new Error(`Could not format ${file}: ${errors[0].message}`);
  }

  if (existsSync(target) && readFileSync(target, 'utf8') === code) {
    return;
  }

  const temp = `${target}.${process.pid}.tmp`;
  writeFileSync(temp, code);
  renameSync(temp, target);
}

function read(file) {
  return readFileSync(join(source, file), 'utf8');
}

mkdirSync(destination, { recursive: true });

await stage('surge-menu-artwork.ts', artworkSource);

await stage('surge-menu-bolt.ts', read('bolt.ts'));

await stage('surge-menu-projects.ts', read('projects.ts'));

await stage(
  'surge-menu-controller.ts',
  read('surge-menu.ts')
    .replaceAll('./generated/artwork.js', './surge-menu-artwork')
    .replaceAll('./bolt.js', './surge-menu-bolt')
    .replaceAll('./projects.js', './surge-menu-projects')
);

await stage(
  'surge-menu.tsx',
  `${read('react.tsx').replaceAll('./surge-menu.js', './surge-menu-controller')}
export {
  createSurgeMenu,
  type ProjectId,
  type SurgeMenuController,
  type SurgeMenuOptions,
} from './surge-menu-controller';
`
);
