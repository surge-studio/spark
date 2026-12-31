import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import test from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const { items } = JSON.parse(read('../registry.json'));
const registry = JSON.parse(read('../package.json'));
const library = JSON.parse(read('../../ui/package.json'));

test('studio controls install the same public files as the npm modules', () => {
  for (const [name, type] of Object.entries({
    'preset-browser': 'registry:block',
    'viewport-toolbar': 'registry:ui',
  })) {
    const item = items.find((candidate) => candidate.name === name);
    assert.equal(item.type, type);
    assert.equal(item.files[0].type, 'registry:ui');
    assert.equal(registry.exports[`./${name}`], `./${item.files[0].path}`);
    assert.deepEqual(library.exports[`./${name}`], {
      types: `./dist/${name}.d.ts`,
      default: `./dist/${name}.js`,
    });

    const example = read(
      `../../../apps/docs/components/previews/studio/${name}.tsx`
    );

    const local = new Set(
      item.files.map((file) => basename(file.path, '.tsx'))
    );

    for (const [, source] of example.matchAll(
      /@spark\/registry\/(?<module>[\w-]+)/gu
    )) {
      assert.ok(local.has(source), `${name} example requires ${source}`);
    }

    assert.doesNotMatch(example, /from ['"](?:@\/|next\/|\.)/u);
  }
});

const isUiFile = (file) => file.type === 'registry:ui';

test('each individual UI install includes its relative imports and stays independent of the demo', () => {
  for (const item of items.filter((entry) => isUiFile(entry.files[0]))) {
    const supplied = new Set(
      item.files.map((file) => basename(file.path).replace(/\.tsx?$/u, ''))
    );

    for (const file of item.files.filter(isUiFile)) {
      const source = read(`../${file.path}`);
      assert.doesNotMatch(
        source,
        /from ['"](?:@spark\/|@surge-studio\/spark|@\/components\/editor|next\/)/u
      );

      for (const [, dependency] of source.matchAll(
        /from ['"]\.\/(?<module>[\w-]+)['"]/gu
      )) {
        assert.ok(
          supplied.has(dependency),
          `${item.name} needs ${dependency} in ${file.path}`
        );
      }
    }
  }
});
