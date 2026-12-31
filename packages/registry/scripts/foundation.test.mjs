import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import test from 'node:test';

function read(file) {
  return readFileSync(new URL(file, import.meta.url), 'utf8');
}

const { items } = JSON.parse(read('../registry.json'));
const registry = JSON.parse(read('../package.json'));
const library = JSON.parse(read('../../ui/package.json'));

// Preserve the public URLs and subpaths independently of any changes upstream.
const foundation = [
  'accordion',
  'alert',
  'alert-dialog',
  'aspect-ratio',
  'attachment',
  'avatar',
  'badge',
  'breadcrumb',
  'button',
  'button-group',
  'calendar',
  'card',
  'carousel',
  'chart',
  'checkbox',
  'code-block',
  'collapsible',
  'combobox',
  'command',
  'context-menu',
  'data-table',
  'date-picker',
  'dialog',
  'direction',
  'drawer',
  'dropdown-menu',
  'empty',
  'field',
  'form',
  'hover-card',
  'input',
  'input-group',
  'input-otp',
  'item',
  'kbd',
  'label',
  'marker',
  'menubar',
  'native-select',
  'navigation-menu',
  'pagination',
  'popover',
  'progress',
  'questionnaire',
  'radio-group',
  'resizable',
  'scroll-area',
  'select',
  'separator',
  'sheet',
  'sidebar',
  'skeleton',
  'slider',
  'spinner',
  'switch',
  'table',
  'tabs',
  'textarea',
  'toast',
  'toggle',
  'toggle-group',
  'tooltip',
  'typography',
];

test('every foundation guide, npm subpath and editable item uses the same source', () => {
  for (const name of foundation) {
    const item = items.find((candidate) => candidate.name === name);
    assert.ok(item?.categories.includes('primitives'), name);
    const file = item.files[0];
    assert.equal(file.type, 'registry:ui');
    assert.equal(basename(file.path), `${name}.tsx`);
    assert.equal(registry.exports[`./${name}`], `./${file.path}`);
    assert.equal(library.exports[`./${name}`]?.default, `./dist/${name}.js`);
    assert.equal(library.exports[`./${name}`]?.types, `./dist/${name}.d.ts`);

    if (!['form', 'typography'].includes(name)) {
      assert.ok(
        item.files.some((entry) => entry.path.endsWith('/shadcn.LICENSE.txt')),
        name
      );
    }
  }
});

test('Vega components use one foundation and matching dependency versions', () => {
  for (const [name, range] of Object.entries(library.dependencies)) {
    assert.doesNotMatch(name, /^(?:@radix-ui\/|radix-ui$|cmdk$|cn$)/u);
    assert.equal(registry.dependencies[name], range, name);
  }

  for (const item of items.filter((entry) =>
    entry.categories.includes('primitives')
  )) {
    const source = read(`../${item.files[0].path}`);
    assert.doesNotMatch(
      source,
      /IconPlaceholder|@\/registry\/|@radix-ui\/|from ['"](?:cn|cmdk|radix-ui)['"]/u,
      item.name
    );

    for (const specifier of item.dependencies ?? []) {
      const split = specifier.lastIndexOf('@');
      const name = specifier.slice(0, split);
      assert.equal(
        specifier.slice(split + 1),
        registry.dependencies[name],
        `${item.name} needs ${specifier}`
      );
    }
  }
});
