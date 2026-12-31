import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = resolve(import.meta.dirname, '..');
const manifest = 'packages/ui/package.json';

const { name, version, publishConfig } = JSON.parse(
  readFileSync(join(root, manifest), 'utf8')
);

const registry = 'https://registry.npmjs.org';
const versionUrl = `${registry}/${name.replace('/', '%2f')}/${version}`;
const filename = `surge-studio-spark-${version}.tgz`;
const output = join(root, 'qa-artifacts');

const git = (...args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

const integrity = (bytes) =>
  `sha512-${createHash('sha512').update(bytes).digest('base64')}`;

assert.equal(name, '@surge-studio/spark');

assert.equal(publishConfig.access, 'public');

assert.match(version, /^\d+\.\d+\.\d+$/u, 'Use a stable version for latest');

export function needsRelease(before) {
  return (
    before.private === true ||
    before.name !== name ||
    before.version !== version
  );
}

export function packageReport(bytes, commit) {
  return {
    name,
    version,
    commit,
    tarball: filename,
    integrity: integrity(bytes),
  };
}

function record(directory) {
  const bytes = readFileSync(join(output, filename));
  const report = packageReport(bytes, git('rev-parse', 'HEAD'));
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, filename), bytes);
  writeFileSync(
    join(directory, 'verification.json'),
    `${JSON.stringify(report, null, 2)}\n`
  );
  console.log(
    `Saved the tested archive and verification report in ${directory}`
  );
}

export function checkArchive(directory, commit) {
  const report = JSON.parse(
    readFileSync(join(directory, 'verification.json'), 'utf8')
  );

  const expected = packageReport(
    readFileSync(join(directory, filename)),
    commit
  );

  assert.deepEqual(report, expected, 'Archive, package or commit mismatch');

  return expected.integrity;
}

const get = (url) =>
  fetch(url, {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
  });

export async function checkDownload(metadata, expected, request = get) {
  assert.equal(metadata.name, name);
  assert.equal(metadata.version, version);
  const { dist } = metadata;
  const url = new URL(dist.tarball);
  assert.equal(url.origin, registry);

  if (expected) {
    assert.equal(
      dist.integrity,
      expected,
      'npm has different bytes for this version'
    );
  }

  const response = await request(url);

  if (!response.ok) {
    return false;
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  assert.equal(
    integrity(bytes),
    dist.integrity,
    'npm download failed its integrity check'
  );

  return true;
}

async function waitForPackage(expected) {
  const deadline = Date.now() + 20 * 60_000;
  console.log(`Checking npm for ${name}@${version}`);

  // The Vercel build and the GitHub Actions workflow can start together.
  /* oxlint-disable no-await-in-loop */
  while (Date.now() < deadline) {
    try {
      const response = await get(versionUrl);

      if (
        response.ok &&
        (await checkDownload(await response.json(), expected))
      ) {
        console.log(`Verified the public download of ${name}@${version}.`);

        return;
      }
    } catch (error) {
      if (!(error instanceof TypeError || error.name === 'TimeoutError')) {
        throw error;
      }

      console.warn(error.message);
    }

    await delay(15_000);
  }

  /* oxlint-enable no-await-in-loop */
  throw new Error(`Timed out waiting for ${versionUrl}`);
}

async function publish(directory) {
  const commit = git('rev-parse', 'HEAD');
  const expected = checkArchive(directory, commit);
  assert.equal(process.env.GITHUB_REPOSITORY, 'surge-studio/spark');
  assert.equal(process.env.GITHUB_REF, 'refs/heads/main');
  assert.equal(process.env.GITHUB_SHA, commit);
  const response = await get(versionUrl);

  if (!response.ok) {
    assert.equal(
      response.status,
      404,
      'Could not confirm npm version availability'
    );
    execFileSync(
      'npm',
      [
        'publish',
        join(directory, filename),
        '--ignore-scripts',
        '--access',
        'public',
        '--tag',
        'latest',
        '--registry',
        registry,
      ],
      { cwd: directory, stdio: 'inherit' }
    );
  }

  await waitForPackage(expected);
}

async function main(action, argument) {
  if (action === 'website') {
    if (process.env.VERCEL_ENV === 'production') {
      await waitForPackage();
    }

    return;
  }

  if (action === 'detect') {
    assert.match(argument, /^[a-f0-9]{40}$/u);
    const before = JSON.parse(git('show', `${argument}:${manifest}`));
    console.log(`publish=${needsRelease(before)}`);

    return;
  }

  assert.equal(git('status', '--porcelain'), '', 'Verify a clean checkout');
  const directory = argument ? resolve(argument) : join(output, 'package');

  if (action === 'record') {
    record(directory);
  } else if (action === 'publish') {
    await publish(directory);
  } else if (action === 'check') {
    checkArchive(directory, git('rev-parse', 'HEAD'));
  } else {
    throw new Error('Expected detect, website, record, check or publish');
  }
}

if (import.meta.main) {
  await main(...process.argv.slice(2));
}
