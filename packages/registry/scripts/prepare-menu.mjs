import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';

import { artworkSource } from '../../../experiments/surge-projects/artwork.mjs';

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
function stage(file, content) {
  const target = join(destination, file);

  if (existsSync(target) && readFileSync(target, 'utf8') === content) {
    return;
  }

  const temp = `${target}.${process.pid}.tmp`;
  writeFileSync(temp, content);
  renameSync(temp, target);
}

function read(file) {
  return readFileSync(join(source, file), 'utf8');
}

mkdirSync(destination, { recursive: true });

stage('surge-menu-artwork.ts', artworkSource);

stage('surge-menu-bolt.ts', read('bolt.ts'));

stage('surge-menu-projects.ts', read('projects.ts'));

stage(
  'surge-menu-controller.ts',
  read('surge-menu.ts')
    .replaceAll('./generated/artwork.js', './surge-menu-artwork')
    .replaceAll('./bolt.js', './surge-menu-bolt')
    .replaceAll('./projects.js', './surge-menu-projects')
);

stage(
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
