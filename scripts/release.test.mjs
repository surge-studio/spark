import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  checkArchive,
  checkDownload,
  needsRelease,
  packageReport,
} from './release.mjs';

const bytes = Buffer.from('verified package');
const report = packageReport(bytes, 'abc123');
const { name, version, integrity, tarball } = report;

const metadata = {
  name,
  version,
  dist: { integrity, tarball: `https://registry.npmjs.org/${tarball}` },
};

const respond = () => new Response(bytes);

test('a public package name or version change triggers a release exactly once', () => {
  assert.ok(needsRelease({ name: '@spark/ui', version, private: true }));
  assert.ok(needsRelease({ name, version: '0.0.0' }));
  assert.ok(needsRelease({ name, version, private: true }));
  assert.equal(needsRelease({ name, version }), false);
});

test('publishing requires the archive and commit that passed the clean installs', (context) => {
  const dir = mkdtempSync(join(tmpdir(), 'spark-archive-'));
  context.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'verification.json'), JSON.stringify(report));
  const archive = join(dir, tarball);
  writeFileSync(archive, bytes);
  assert.equal(checkArchive(dir, report.commit), integrity);
  assert.throws(() => checkArchive(dir, 'different'), /mismatch/u);
  writeFileSync(archive, 'different');
  assert.throws(() => checkArchive(dir, report.commit), /mismatch/u);
});

test('the public tarball must come from npm and match both integrity values', async () => {
  assert.ok(await checkDownload(metadata, integrity, respond));
  await assert.rejects(
    checkDownload(metadata, 'wrong', respond),
    /different bytes/u
  );
  await assert.rejects(
    checkDownload(metadata, integrity, () => new Response('different')),
    /integrity check/u
  );

  const offsite = {
    ...metadata,
    dist: { integrity, tarball: 'https://example.com/other.tgz' },
  };

  await assert.rejects(
    checkDownload(offsite, integrity, respond),
    assert.AssertionError
  );
});

test('the production docs cache tracks the public package and npm check', () => {
  const output = execFileSync(
    process.execPath,
    [
      fileURLToPath(import.meta.resolve('turbo')),
      'run',
      'build',
      '--filter=@spark/docs',
      '--dry=json',
    ],
    { cwd: new URL('..', import.meta.url), encoding: 'utf8' }
  );

  const docs = JSON.parse(output).tasks.find(
    (task) => task.taskId === '@spark/docs#build'
  );

  assert.ok(docs.inputs['../../packages/ui/package.json']);
  assert.ok(docs.inputs['../../scripts/release.mjs']);
  assert.ok(docs.resolvedTaskDefinition.env.includes('VERCEL_ENV'));
});

test('the website waits until the archive itself can be downloaded', async () => {
  assert.equal(
    await checkDownload(
      metadata,
      undefined,
      () => new Response(null, { status: 404 })
    ),
    false
  );
  assert.ok(await checkDownload(metadata, undefined, respond));
  await assert.rejects(
    checkDownload({ ...metadata, version: '0.0.0' }, undefined, respond),
    assert.AssertionError
  );
});
