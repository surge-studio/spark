import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Run on demand. Releases and local builds never depend on a moving catalogue.
const url = 'https://ui.shadcn.com/r/styles/base-vega/registry.json';
const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });

assert.ok(response.ok, `Vega registry returned ${response.status}`);

const upstream = await response.json();

const spark = JSON.parse(
  readFileSync(new URL('../registry.json', import.meta.url), 'utf8')
);

const installed = new Set(
  spark.items
    .filter((item) => item.categories.includes('primitives'))
    .map((item) => item.name)
);

// The shadcn CLI’s add --all command skips the legacy Sonner implementation. The current
// Base UI Toast covers notifications. Form has no upstream source file.
const excluded = new Set([
  'bubble',
  'message',
  'message-scroller',
  'trace',
  'sonner',
]);

const expected = upstream.items
  .filter(
    (item) =>
      item.type === 'registry:ui' &&
      item.files?.length &&
      !excluded.has(item.name)
  )
  .map((item) => item.name);

assert.ok(
  expected.includes('button') && expected.includes('toast'),
  'Unexpected Vega registry format'
);

const missing = expected.filter((name) => !installed.has(name)).toSorted();

assert.deepEqual(
  missing,
  [],
  `Review new or missing Vega items: ${missing.join(', ')}`
);

console.log(
  `Found all ${expected.length} general-purpose Vega items in Spark.`
);
