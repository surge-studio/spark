import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Every component installs the same notice. Keep the host's LICENSE untouched.
export const notice = {
  path: 'registry/spark.LICENSE.txt',
  type: 'registry:file',
  target: '@components/spark.LICENSE.txt',
};

export const licenseFile = {
  ...notice,
  content: readFileSync(new URL('../../../LICENSE', import.meta.url), 'utf8'),
};

if (import.meta.main) {
  const output = resolve(import.meta.dirname, '../public/r');
  const indexPath = join(output, 'registry.json');
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));

  for (const item of index.items) {
    const path = join(output, `${item.name}.json`);
    const payload = JSON.parse(readFileSync(path, 'utf8'));
    item.files.push(notice);
    payload.files.push(licenseFile);
    writeFileSync(path, JSON.stringify(payload, null, 2));
  }

  writeFileSync(indexPath, JSON.stringify(index, null, 2));
}
