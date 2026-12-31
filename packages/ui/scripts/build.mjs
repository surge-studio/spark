import '../../registry/scripts/prepare-menu.mjs';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const source = resolve(root, '../registry');

const registry = JSON.parse(
  readFileSync(join(source, 'registry.json'), 'utf8')
);

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const staging = mkdtempSync(join(root, '.build-'));
const typecheck = process.argv.includes('--noEmit');

try {
  const paths = new Map();
  const exports = [];
  const notices = [];

  // Compile each public file once, even when several items install it.
  for (const item of registry.items) {
    const entry = pkg.exports[`./${item.name}`];

    if (
      entry?.default !== `./dist/${item.name}.js` ||
      entry.types !== `./dist/${item.name}.d.ts`
    ) {
      throw new Error(`Missing or invalid subpath for ${item.name}`);
    }

    for (const specifier of item.dependencies ?? []) {
      // A leading @ belongs to a scope. A later one introduces the version.
      const split = specifier.lastIndexOf('@');
      const name = split > 0 ? specifier.slice(0, split) : specifier;
      const range = pkg.dependencies[name] ?? pkg.peerDependencies[name];

      if (!range || specifier !== `${name}@${range}`) {
        throw new Error(
          `Align ${item.name} dependency ${specifier} with the package (${range}).`
        );
      }
    }

    exports.push(`export * from './${item.name}.js';`);

    for (const file of item.files) {
      const name = basename(file.path);

      if (paths.has(name) && paths.get(name) !== file.path) {
        throw new Error(`Conflicting registry file ${name}`);
      }

      if (!paths.has(name)) {
        paths.set(name, file.path);

        if (file.type === 'registry:file') {
          notices.push(file.path);
        } else {
          // Keep the package independent of the consumer's shadcn aliases.
          const code = readFileSync(join(source, file.path), 'utf8')
            .replaceAll('@/lib/utils', './utils')
            .replace(
              /from (?<quote>['"])(?<specifier>\.\/[\w-]+)\k<quote>/gu,
              'from $<quote>$<specifier>.js$<quote>'
            );

          writeFileSync(join(staging, name), code);
        }
      }
    }
  }

  copyFileSync(
    join(source, 'registry/lib/utils.ts'),
    join(staging, 'utils.ts')
  );
  writeFileSync(join(staging, 'index.ts'), exports.join('\n'));
  writeFileSync(
    join(staging, 'tsconfig.json'),
    JSON.stringify({ extends: '../tsconfig.json', include: ['*.tsx', '*.ts'] })
  );
  execFileSync(
    resolve(root, '../../node_modules/.bin/tsc'),
    ['-p', staging, ...(typecheck ? ['--noEmit'] : [])],
    { stdio: 'inherit' }
  );

  if (!typecheck) {
    const output = join(staging, 'dist');
    // The package is packed separately from the repository root.
    copyFileSync(resolve(root, '../../LICENSE'), join(root, 'LICENSE'));

    for (const file of notices) {
      copyFileSync(join(source, file), join(output, basename(file)));
    }

    rmSync(join(root, 'dist'), { recursive: true, force: true });
    renameSync(output, join(root, 'dist'));
    console.log(
      `Built ${pkg.name} from ${registry.items.length} registry items.`
    );
  }
} finally {
  rmSync(staging, { recursive: true, force: true });
}
