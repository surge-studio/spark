import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  font,
  glyph,
  symbol,
} from '../../packages/registry/registry/default/surge-menu/artwork.mjs';
import {
  projects,
  studio,
} from '../../packages/registry/registry/default/surge-menu/surge-menu-projects.ts';

const source = import.meta.dirname;
const out = join(source, '../../qa-artifacts/surge-switcher');
const dist = join(source, '../../packages/ui/dist');

const text = (path) => readFileSync(path, 'utf8');
// Build one offline page with the actual compiled TypeScript module.
// The component never imports screenshots or preview controls.

const shots = {};

for (const id of ['temploid', 'assets', 'jellybeans', 'spark', 'surge', 'ev']) {
  const project = id === 'surge' ? studio : projects[id];
  shots[id] = { name: project.name };
  const captures = { jellybeans: ['header'] };

  for (const variant of captures[id] ?? ['header', 'footer']) {
    const image = (width) => {
      let filename = `${variant}-${id}-${width}`;

      if (id === 'ev' && variant === 'footer') {
        filename = width === 1360 ? 'ev-footer' : 'ev-mobile';
      }

      if (id === 'surge' && variant === 'header') {
        filename = `surge-${width}`;
      }

      return `data:image/jpeg;base64,${readFileSync(join(out, `${filename}.jpg`)).toString('base64')}`;
    };

    shots[id][variant] = [image(1360), image(390)];
  }
}

const code = text(join(dist, 'surge-menu-controller.js')).replace(
  /\.\/surge-menu-(?:artwork|bolt)\.js/g,
  (path) =>
    `data:text/javascript;base64,${readFileSync(join(dist, path)).toString('base64')}`
);

const demo = text(join(source, 'preview.js'));

const html = text(join(source, 'preview.html'))
  .replace(
    '/* font */',
    () =>
      `@font-face{font-family:InterVariable;src:${font};font-display:swap;font-weight:100 900}`
  )
  .replaceAll(/<!-- icon:(?<icon>\w+) -->/g, (_, name) =>
    name === 'Surge' ? symbol : glyph(name)
  )
  .replace(
    '<!-- menu preview -->',
    () => `<script type="module">
     ${code}
     const screenshots = ${JSON.stringify(shots)};
     ${demo}
    </script>`
  );

writeFileSync(join(out, 'surge-menu.html'), html);
