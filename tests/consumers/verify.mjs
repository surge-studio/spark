import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { chromium, expect } from '@playwright/test';

import {
  exampleSource,
  menuLogoExample,
} from '../../packages/content/src/example-source.ts';
import {
  groups,
  projects,
} from '../../packages/registry/registry/default/surge-menu/surge-menu-projects.ts';

const workspace = resolve(import.meta.dirname, '../..');
const license = readFileSync(join(workspace, 'LICENSE'), 'utf8').trim();

const manifest = JSON.parse(
  readFileSync(join(workspace, 'packages/ui/package.json'), 'utf8')
);

const registry = join(workspace, 'packages/registry/public/r');

const tarball = join(
  workspace,
  'qa-artifacts',
  `surge-studio-spark-${manifest.version}.tgz`
);

const shadcn = join(workspace, 'packages/registry/node_modules/.bin/shadcn');
const indexFile = join(registry, 'registry.json');
const { items } = JSON.parse(readFileSync(indexFile, 'utf8'));

const examples = [
  'slider-field',
  'color-field',
  'preset-picker',
  'viewport-toolbar',
  'preset-browser',
  'button',
  'input',
  'inspector-section',
  'toggle',
  'theme-switcher',
];

function componentFolder(name) {
  return items.find((item) => item.name === name).files[0].type ===
    'registry:ui'
    ? 'components/ui'
    : 'components';
}

const root = mkdtempSync(join(tmpdir(), 'spark-consumers-'));

function run(cwd, executable, ...args) {
  execFileSync(executable, args, {
    cwd,
    stdio: 'inherit',
    env: {
      ...process.env,
      npm_config_audit: 'false',
      npm_config_fund: 'false',
      npm_config_prefer_offline: 'true',
    },
  });
}

function modify(path, from, to) {
  const original = readFileSync(path, 'utf8');
  assert.ok(original.includes(from));
  writeFileSync(path, original.replace(from, to));
}

function addGuideExamples(dir, kind) {
  const previews = join(workspace, 'apps/docs/components/previews');
  const destination = join(dir, 'examples');
  mkdirSync(destination);

  const filenames = ['foundation', 'studio'].flatMap((folder) =>
    readdirSync(join(previews, folder))
      .filter((file) => file.endsWith('.tsx'))
      .map((filename) => ({ folder, filename }))
  );

  for (const { folder, filename } of filenames) {
    const example = readFileSync(join(previews, folder, filename), 'utf8');
    const source = exampleSource(example, kind === 'npm');
    assert.doesNotMatch(source, /@spark\//u);

    if (kind === 'registry') {
      // An example must work after adding only the item on its guide.
      const item = items.find(({ name }) => filename === `${name}.tsx`);
      assert.ok(item, filename);

      const files = new Set(
        item.files.map(({ path }) => basename(path, '.tsx'))
      );

      for (const [specifier] of source.matchAll(
        /@\/components\/ui\/[\w-]+/gu
      )) {
        assert.ok(
          files.has(basename(specifier)),
          `${filename} needs ${specifier}`
        );
      }
    }

    writeFileSync(join(destination, filename), source);
  }

  writeFileSync(
    join(destination, 'surge-menu.tsx'),
    menuLogoExample(kind === 'npm')
  );
  console.log(`Checking ${filenames.length + 1} copyable examples in ${kind}.`);
}

function verifyTreeShaking(dir) {
  const { buildSync } = createRequire(join(dir, 'package.json'))('esbuild');

  const app = buildSync({
    absWorkingDir: dir,
    stdin: {
      contents: "export { Button } from '@surge-studio/spark'",
      resolveDir: dir,
    },
    bundle: true,
    format: 'esm',
    minify: true,
    external: ['react', 'react-dom'],
    metafile: true,
    write: false,
  });

  const [output] = Object.values(app.metafile.outputs);

  const included = Object.entries(output.inputs)
    .filter(([, meta]) => meta.bytesInOutput > 0)
    .map(([file]) => file);

  const components = included
    .filter((file) => file.includes('/@surge-studio/spark/dist/'))
    .map((file) => basename(file))
    .toSorted();

  assert.deepEqual(components, ['button.js', 'utils.js']);

  for (const file of included) {
    assert.doesNotMatch(
      file,
      /\/(?:@radix-ui|cmdk|recharts|react-day-picker|@tanstack|embla-carousel-react|react-resizable-panels|input-otp)\//u
    );
  }

  console.log(
    'Root Button import includes only button.js and utils.js from Spark.'
  );
}

function install(kind) {
  const dir = join(root, kind);
  cpSync(join(import.meta.dirname, 'fixture'), dir, { recursive: true });

  if (kind === 'npm') {
    run(dir, 'npm', 'install', '--ignore-scripts', tarball);
    modify(
      join(dir, 'styles.css'),
      "@source './components';",
      "@import '@surge-studio/spark/tailwind.css';"
    );
    verifyTreeShaking(dir);
    addGuideExamples(dir, kind);
    const packageRoot = join(dir, 'node_modules/@surge-studio/spark');

    const installed = JSON.parse(
      readFileSync(join(packageRoot, 'package.json'), 'utf8')
    );

    assert.equal(installed.name, manifest.name);
    assert.equal(installed.version, manifest.version);
    assert.equal(installed.author, 'Surge Studio');
    assert.equal(installed.license, 'MIT');
    assert.equal(
      readFileSync(join(packageRoot, 'LICENSE'), 'utf8').trim(),
      license
    );
    assert.notEqual(installed.private, true);
    assert.equal(installed.publishConfig.access, 'public');
    assert.ok(!JSON.stringify(installed).includes('workspace:'));
    assert.ok(existsSync(join(packageRoot, 'tailwind.css')));
    const dist = join(packageRoot, 'dist');
    const expected = new Set(['index.js', 'utils.js']);

    for (const item of items) {
      for (const file of item.files) {
        if (file.type !== 'registry:file') {
          const filename = file.path.split('/').at(-1);
          expected.add(filename.replace(/\.tsx?$/u, '.js'));
        }
      }
    }

    const scripts = readdirSync(dist).filter((file) => file.endsWith('.js'));
    assert.deepEqual(new Set(scripts), expected);

    for (const filename of scripts) {
      const code = readFileSync(join(dist, filename), 'utf8');
      assert.doesNotMatch(code, /from ['"](?:@spark\/|@\/|next\/|\.\.\/)/u);
    }

    run(
      dir,
      'node',
      '--input-type=module',
      '-e',
      `
      import * as library from '@surge-studio/spark';
      const items = ${JSON.stringify(items.map(({ name }) => ({ name })))};
      for (const {name} of items) {
        const item = await import('@surge-studio/spark/'+name);
        const exports = Object.keys(item);
        if(!exports.length || exports.some(key=>library[key]!==item[key])) throw new Error('Invalid public export '+name);
      }`
    );
  } else {
    run(dir, 'npm', 'install', '--ignore-scripts');
    const hostLicense = join(dir, 'LICENSE');
    writeFileSync(hostLicense, 'Host project licence\n');

    // Install the examples separately to catch missing dependencies.
    for (const name of examples) {
      if (name === 'preset-browser') {
        // The standalone fields must not overwrite a host's primitives.
        // The browser block installed next includes its own Popover.
        for (const primitive of ['slider', 'popover']) {
          assert.ok(
            !existsSync(join(dir, 'components/ui', `${primitive}.tsx`))
          );
        }
      }

      const source = join(root, `${name}.json`);
      cpSync(join(registry, `${name}.json`), source);
      run(dir, shadcn, 'add', source, '--yes');
      assert.equal(
        readFileSync(join(dir, 'components/spark.LICENSE.txt'), 'utf8').trim(),
        license,
        `Missing or altered Spark licence after installing ${name}`
      );
      assert.equal(readFileSync(hostLicense, 'utf8'), 'Host project licence\n');
      modify(
        join(dir, 'main.tsx'),
        name === 'slider-field'
          ? "'@surge-studio/spark'"
          : `'@surge-studio/spark/${name}'`,
        `'@/${componentFolder(name)}/${name}'`
      );
    }

    // Installing the switcher alone should bring its matching provider.
    modify(
      join(dir, 'main.tsx'),
      "'@surge-studio/spark/theme-provider'",
      "'@/components/theme-provider'"
    );
    assert.ok(!existsSync(join(dir, 'node_modules/@surge-studio/spark')));
  }

  run(dir, 'npm', 'run', 'build');

  return pathToFileURL(join(dir, 'index.html')).href;
}

function publicTypes(path) {
  return readFileSync(path, 'utf8')
    .replaceAll('"', "'")
    // The published ESM files include extensions on relative imports.
    .replaceAll(/'(?<path>\.\/[\w-]+)\.js'/gu, "'$<path>'")
    .replaceAll(/\s+/gu, ' ');
}

// An all-items install can mask a missing sibling or npm dependency.
function verifyIndividualItems() {
  const fromConsumer = createRequire(join(root, 'registry/package.json'));
  const { buildSync } = fromConsumer('esbuild');

  for (const { name } of items) {
    const payload = JSON.parse(
      readFileSync(join(registry, `${name}.json`), 'utf8')
    );

    const folder = join(root, 'individual', name);
    mkdirSync(folder, { recursive: true });

    for (const file of payload.files) {
      if (file.type !== 'registry:file') {
        writeFileSync(join(folder, basename(file.path)), file.content);
      }
    }

    buildSync({
      absWorkingDir: folder,
      entryPoints: [`${name}.tsx`],
      external: [
        'react',
        'react-dom',
        '@/lib/utils',
        ...(payload.dependencies ?? []).map((specifier) => {
          const split = specifier.lastIndexOf('@');

          return split > 0 ? specifier.slice(0, split) : specifier;
        }),
      ],
      bundle: true,
      jsx: 'automatic',
      write: false,
    });
  }

  console.log(`Bundled all ${items.length} registry items in isolation.`);
}

function installCatalog(kind) {
  const dir = join(root, kind);

  const sources = items
    .filter(({ name }) => !examples.includes(name))
    .map(({ name }) => {
      const source = join(root, `${name}.json`);
      cpSync(join(registry, `${name}.json`), source);

      return source;
    });

  run(dir, shadcn, 'add', ...sources, '--yes', '--overwrite');

  for (const { name } of items) {
    const folder = componentFolder(name);
    assert.ok(
      existsSync(join(dir, folder, `${name}.tsx`)),
      `Missing local source for ${name}`
    );
  }

  assert.ok(!existsSync(join(dir, 'node_modules/@surge-studio/spark')));
  addGuideExamples(dir, kind);
  run(dir, 'npm', 'run', 'build');
  console.log(`Installed and compiled all ${items.length} items in ${kind}.`);
}

async function verifyComboboxHydration(browser, kind) {
  const dir = join(root, kind);
  const fromConsumer = createRequire(join(dir, 'package.json'));
  const { buildSync } = fromConsumer('esbuild');

  const bundle = (code, options) =>
    buildSync({
      absWorkingDir: dir,
      stdin: {
        contents: `
          import Example from './examples/combobox';
          const fields = <><Example /><Example /></>;
          ${code}
        `,
        resolveDir: dir,
        loader: 'tsx',
      },
      jsx: 'automatic',
      define: { 'process.env.NODE_ENV': '"production"' },
      bundle: true,
      ...options,
    });

  bundle(
    "import { renderToString } from 'react-dom/server'; module.exports = renderToString(fields);",
    { platform: 'node', outfile: 'combobox.cjs' }
  );

  const client = bundle(
    "import { hydrateRoot } from 'react-dom/client'; hydrateRoot(document.querySelector('main'), fields);",
    { write: false }
  );

  const page = await browser.newPage();

  try {
    await page.setContent(`<main>${fromConsumer('./combobox.cjs')}</main>`);
    // The open popup hides other inputs from the accessibility tree.
    const fields = page.locator('input[role="combobox"]');
    await expect(fields).toHaveCount(2);
    await fields.first().fill('copp');
    await fields.last().fill('brus');
    await page.addScriptTag({ content: client.outputFiles[0].text });

    await expect(page.getByRole('option')).toHaveText(['Brushed steel']);
    await expect(fields.last()).toBeFocused();
    await expect(fields.first()).toHaveValue('copp');
    await expect(fields.first()).toHaveAttribute('aria-expanded', 'false');
    await fields.last().press('Escape');
    await fields.first().click();
    await expect(page.getByRole('option')).toHaveText(['Copper']);
  } finally {
    await page.close();
  }
}

async function verifyFoundation(browser, kind) {
  const dir = join(root, kind);
  const { buildSync } = createRequire(join(dir, 'package.json'))('esbuild');

  const source = exampleSource(
    `
    import { createRoot } from 'react-dom/client';
    import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@spark/registry/carousel';
    import { Checkbox } from '@spark/registry/checkbox';
    import CommandExample from './examples/command';
    import DataTableExample from './examples/data-table';
    import DatePickerExample from './examples/date-picker';
    import SelectExample from './examples/select';
    createRoot(document.querySelector('main')).render(
      <>
        <div style={{display: 'grid', gap: 20, justifyItems: 'start'}}>
          <CommandExample />
          <SelectExample />
          <DatePickerExample />
          <DataTableExample />
          <Checkbox indeterminate aria-label="Select all" />
        </div>
        <Carousel orientation="vertical" aria-label="Layers" style={{marginBlock: 54}}>
          <CarouselContent style={{height: 90}}>
            <CarouselItem><input aria-label="Layer name" defaultValue="Copper" /></CarouselItem>
            <CarouselItem>Glass</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </>
    );
  `,
    kind === 'npm'
  );

  const { outputFiles } = buildSync({
    absWorkingDir: dir,
    stdin: { contents: source, resolveDir: dir, loader: 'tsx' },
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
    bundle: true,
    write: false,
  });

  const page = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 460, height: 940 },
  });

  try {
    await page.setContent('<main style="padding:20px"></main>');
    await page.addStyleTag({ path: join(dir, 'app.css') });
    await page.addScriptTag({ content: outputFiles[0].text });
    const previous = page.getByRole('button', { name: 'Previous slide' });
    const next = page.getByRole('button', { name: 'Next slide' });
    await expect(next).toBeEnabled();
    await expect(page.getByRole('checkbox')).toHaveAttribute(
      'aria-checked',
      'mixed'
    );
    await expect(
      page.locator('[data-slot="checkbox-indicator"] svg.lucide-minus')
    ).toBeVisible();

    async function snapshot(theme) {
      await page.evaluate((mode) => {
        document.documentElement.className = mode;
      }, theme);

      return page.screenshot({ animations: 'disabled' });
    }

    const snapshots = [await snapshot('light'), await snapshot('dark')];
    await page.getByRole('textbox', { name: 'Layer name' }).press('ArrowDown');
    await expect(previous).toBeDisabled();
    await next.press('ArrowDown');
    await expect(previous).toBeEnabled();
    await previous.press('ArrowUp');
    await expect(previous).toBeDisabled();
    const search = page.getByRole('combobox', { name: 'Find an action' });
    await search.fill('duplicate');
    await search.press('Enter');
    await expect(
      page.getByRole('status').filter({ hasText: 'Selected' })
    ).toHaveText('Selected Duplicate layer');

    return snapshots;
  } finally {
    await page.close();
  }
}

async function verifyMenu(browser, kind) {
  const dir = join(root, kind);
  const { buildSync } = createRequire(join(dir, 'package.json'))('esbuild');

  const from = kind === 'npm' ? '@surge-studio/spark' : './components';

  const { outputFiles } = buildSync({
    stdin: {
      contents: `
        import { createRoot } from 'react-dom/client';
        import { StrictMode, useState } from 'react';
        import { SurgeLogo } from '${from}/surge-logo';
        import { SurgeMenu, createSurgeMenu } from '${from}/surge-menu';
        const plain = createSurgeMenu(document.querySelector('#plain'), { current: 'jellybeans' });
        const original = createSurgeMenu(document.querySelector('#original'));
        document.querySelector('#destroy').onclick = () => {
          plain.destroy();
          original.destroy();
        };
        function Brand({ step }) {
          if (step === 0) return null;
          return step === 1 ? <SurgeLogo variant="symbol" /> : <strong>More from Surge</strong>;
        }
        function CustomMenu() {
          const [step, setStep] = useState(0);
          return (
            <>
              <button onClick={() => setStep(step + 1)}>Change content</button>
              <SurgeMenu current="spark" className="custom"><Brand step={step} /></SurgeMenu>
            </>
          );
        }
        createRoot(document.querySelector('main')).render(
          <StrictMode>
            <SurgeMenu current="surge" />
            <SurgeMenu label="Show projects">
              <SurgeLogo variant="symbol" className="w-5" />
            </SurgeMenu>
            <CustomMenu />
          </StrictMode>
        );
      `,
      resolveDir: dir,
      loader: 'tsx',
    },
    jsx: 'automatic',
    bundle: true,
    write: false,
  });

  const page = await browser.newPage({ reducedMotion: 'reduce' });

  try {
    // Exercise host detection without making a request to a launch domain.
    await page.route('https://weapons.surge.studio/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<main></main><button id="plain"></button>
          <footer style="position:fixed;bottom:8px">
            <button id="original"><span>Studio projects</span></button>
            <button id="destroy">Detach</button>
          </footer>`,
      })
    );
    await page.goto('https://weapons.surge.studio/editor');
    await page.addScriptTag({ content: outputFiles[0].text });
    const logo = page.getByRole('button', { name: 'Show projects' });
    await expect(logo.locator('svg')).toHaveAttribute(
      'viewBox',
      '0 0 93.2 116.6'
    );
    const original = page.getByRole('button', { name: 'Studio projects' });
    await expect(original.locator('span')).toHaveText('Studio projects');
    await expect(original.locator('svg')).toHaveCount(0);

    const triggers = page
      .getByRole('button', {
        name: 'Surge projects',
        exact: true,
      })
      .filter({ has: page.locator('svg.lucide-grip') });

    await expect(triggers).toHaveCount(2);
    await expect(triggers.first()).toHaveCSS('width', '40px');
    await expect(triggers.first()).toHaveCSS('height', '40px');

    async function checkTrigger(trigger, current) {
      const grid = trigger.locator('svg');
      await expect(grid.locator('circle')).toHaveCount(9);
      await expect(grid).toHaveCSS('width', '24px');
      await expect(grid).toHaveCSS('height', '24px');
      await trigger.click();
      const menu = page.getByRole('dialog');
      await expect(menu).toBeVisible();
      const ids = Object.values(groups).flat();
      await expect(menu.getByRole('heading')).toHaveText(Object.keys(groups));
      await expect(menu.getByRole('link')).toHaveCount(ids.length);
      await expect(menu.locator('.project .name')).toHaveText(
        ids.map((id) => projects[id].name)
      );
      await expect(
        menu.locator('.project:has(.detail:visible) .name')
      ).toHaveText(['Temploid', 'Free Game Assets', 'Spark', 'EV Native']);
      await expect(
        menu.locator('.project:not(a, button[aria-current])')
      ).toHaveCount(0);
      const back = menu.getByRole('button', { name: `Return to ${current}` });
      await expect(back).toHaveAttribute('aria-current', 'location');
      await expect(menu.locator('[aria-current]')).toHaveCount(1);
      await expect(
        menu.getByRole('link', { name: 'Skies', exact: true })
      ).toHaveAttribute('target', '_blank');
      await back.press('Enter');
      await expect(menu).toBeHidden();
      await expect(trigger).toBeFocused();
      await trigger.click();
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    }

    await checkTrigger(triggers.first(), 'Surge Studio');
    await checkTrigger(triggers.last(), 'Jellybeans');

    async function checkHostDetection(trigger, height) {
      await trigger.click();
      const menu = page.getByRole('dialog');
      await expect(menu.locator('[aria-current]')).toHaveAttribute(
        'data-project',
        'weapons'
      );
      await expect(menu.getByRole('searchbox')).toHaveCount(0);
      await expect(
        menu.getByRole('link', { name: 'Spark', exact: true })
      ).toHaveAttribute('href', 'https://spark.surge.studio/');
      await page.setViewportSize({ width: 1080, height });
      await expect(menu).toBeInViewport({ ratio: 1 });
      await menu
        .getByRole('button', { name: 'Return to Weapons' })
        .press('Enter');
      await expect(trigger).toBeFocused();
    }

    await checkHostDetection(original, 640);
    await checkHostDetection(logo, 800);

    // A child that mounts later must never have an extra grid beside it.
    const change = page.getByRole('button', { name: 'Change content' });
    const custom = page.locator('button.custom');
    await change.click();
    await expect(custom.locator('svg')).toHaveAttribute(
      'viewBox',
      '0 0 93.2 116.6'
    );
    await expect(custom).toHaveAccessibleName('Surge projects');
    await change.click();
    await expect(custom).toHaveAccessibleName('More from Surge');
    await expect(custom.locator('svg')).toHaveCount(0);
    await custom.click();
    await page.getByRole('button', { name: 'Return to Spark' }).click();
    await expect(custom).toBeFocused();
    await page.getByRole('button', { name: 'Detach' }).click();
    await expect(page.locator('#plain')).toBeEmpty();
    await expect(original.locator('span')).toHaveText('Studio projects');
    await expect(original).not.toHaveAttribute('aria-haspopup');
    await expect(page.locator('[data-surge-menu]')).toHaveCount(3);
    console.log(
      `${kind} React and DOM project directory, host detection, grid and custom content passed.`
    );
  } finally {
    await page.close();
  }
}

async function verifyInspector(page, { kind, url }, theme) {
  await page.setViewportSize({ width: 390, height: 560 });
  await page.goto(`${url}?inspector`);
  await expect(
    page.getByRole('button', { name: 'Surface', exact: true })
  ).toBeVisible();

  const controls = page.locator(
    [
      '[data-slot=input]',
      '[data-slot=button]',
      '[data-slot=toggle]',
      '[data-slot=color-input]',
      '[data-slot=slider-input]',
      '[data-slot=field-reset]',
      '[data-layout=compact] [data-slot=slider-control]',
      '[data-layout=filled] [data-slot=slider-control]',
    ].join(',')
  );

  // Three Vega primitives, four value boxes, five resets and two slider bars.
  await expect(controls).toHaveCount(14);

  // A host changing its base text size should resize the full row in one frame.
  const sizes = await controls.evaluateAll((nodes) => {
    const html = document.documentElement;

    const heights = () => [
      ...new Set(nodes.map((node) => node.getBoundingClientRect().height)),
    ];

    const normal = heights();
    html.style.fontSize = '18px';
    const enlarged = heights();
    html.style.removeProperty('font-size');

    return { normal, enlarged };
  });

  assert.deepEqual(
    sizes,
    { normal: [36], enlarged: [40.5] },
    `${kind} control heights`
  );

  const actions = page.locator(
    '[data-slot=inspector-chevron], [data-slot=field-reset]'
  );

  await expect(actions).toHaveCount(7);

  const centers = await actions.evaluateAll((nodes) =>
    nodes.map((node) => {
      const rect = node.getBoundingClientRect();

      return rect.left + rect.width / 2;
    })
  );

  assert.ok(
    Math.max(...centers) - Math.min(...centers) < 1,
    `${kind} action alignment`
  );

  const view = await page.screenshot({
    animations: 'disabled',
    path: join(workspace, 'qa-artifacts', `${kind}-inspector-${theme}.png`),
  });

  await page.getByRole('button', { name: 'Pin surface' }).click();
  const surface = page.getByRole('button', { name: 'Surface', exact: true });
  await expect(surface).toHaveAttribute('aria-expanded', 'true');
  await surface.locator('[data-slot=inspector-chevron]').click();
  await expect(surface).toHaveAttribute('aria-expanded', 'false');

  return view;
}

async function verifyStudio(page, { kind, url }, theme) {
  await page.setViewportSize({ width: 1240, height: 600 });
  await page.goto(`${url}?studio`);
  const studio = page.getByTestId('studio');
  const toggle = page.getByRole('button', { name: 'Dark mode' });
  await expect(toggle).toHaveAttribute(
    'aria-pressed',
    String(theme === 'dark')
  );
  await toggle.click();
  await expect(studio).toHaveAttribute(
    'data-theme',
    theme === 'dark' ? 'light' : 'dark'
  );
  await page.getByRole('radio', { name: 'Dark', exact: true }).click();
  await expect(studio).toHaveAttribute('data-theme', 'dark');
  assert.equal(
    await page.evaluate(() => document.documentElement.className),
    ''
  );
  // The host can own its class and still reuse the controlled switcher.
  const label = theme === 'dark' ? 'Dark' : 'Light';
  await page.getByRole('radio', { name: label, exact: true }).click();
  await expect(studio).toHaveAttribute('data-theme', theme);
  await page.evaluate(() => {
    const selected = document.querySelector('[data-testid=studio]').dataset
      .theme;

    document.documentElement.classList.toggle('dark', selected === 'dark');
  });
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    theme === 'dark' ? 'rgb(24, 24, 27)' : 'rgb(255, 255, 255)'
  );
  const range = page.getByRole('slider', { name: 'Angle' });
  await expect(range).toHaveAttribute('aria-valuetext', '30 degrees left');
  await page.getByRole('button', { name: 'Center' }).click();
  await expect(range).toHaveValue('0');
  await page.getByRole('button', { name: 'Reset Transform section' }).click();
  await expect(range).toHaveValue('-30');
  await page.getByRole('button', { name: 'Choose Sun' }).click();
  const portal = page.getByTestId('custom-portal');
  await portal.getByRole('button', { name: 'Sample screen color' }).click();
  await expect(portal.getByRole('textbox', { name: 'Hex color' })).toHaveValue(
    '#FFEEDD'
  );
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Choose Sky' }).click();
  await portal.getByRole('button', { name: 'Recent' }).click();
  await expect(
    portal.getByRole('group', { name: 'Recent colors' }).getByRole('button')
  ).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.getByRole('radio', { name: 'Bronze' }).click();
  await expect(page.getByTestId('canvas')).toContainText('bronze');
  await page.mouse.move(0, 0);

  return page.screenshot({
    animations: 'disabled',
    path: join(workspace, 'qa-artifacts', `${kind}-studio-${theme}.png`),
  });
}

async function verifyTheme(page, { kind, url }, theme) {
  await page.setViewportSize({ width: 320, height: 100 });
  await page.goto(`${url}?theme`);
  const rootElement = page.locator('html');
  const group = page.getByRole('radiogroup', { name: 'Color theme' });
  const toggle = page.getByRole('button', { name: 'Dark mode' });
  await expect(group.getByRole('radio', { name: 'System' })).toBeChecked();
  await expect(rootElement).toHaveClass(theme);
  await expect(toggle).toHaveAttribute(
    'aria-pressed',
    String(theme === 'dark')
  );
  await expect(group).toHaveCSS('height', '36px');
  await expect(toggle).toHaveCSS('height', '36px');
  await page.mouse.move(0, 0);

  const view = await page.screenshot({
    animations: 'disabled',
    path: join(workspace, 'qa-artifacts', `${kind}-theme-${theme}.png`),
  });

  const other = theme === 'dark' ? 'light' : 'dark';
  await toggle.click();
  await expect(rootElement).toHaveClass(other);
  await expect(
    group.getByRole('radio', { checked: true })
  ).toHaveAccessibleName(other === 'dark' ? 'Dark' : 'Light');
  await page.reload();
  await expect(rootElement).toHaveClass(other);
  await group.getByRole('radio', { name: 'System' }).click();
  await expect(rootElement).toHaveClass(theme);

  return view;
}

async function exercise(browser, theme, { kind, url }) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 705 },
    colorScheme: theme,
    reducedMotion: 'reduce',
  });

  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  try {
    await page.goto(url);
    const slider = page.getByRole('slider', { name: 'Exposure' });
    const entry = page.getByRole('spinbutton', { name: 'Exposure' });
    const output = page.getByTestId('numbers');
    await expect(slider).toHaveAttribute('aria-valuetext', '0.55 EV');
    await expect(slider).toHaveAttribute('type', 'range');
    await expect(slider).toHaveAttribute('min', '-1.25');
    await expect(slider).toHaveAttribute('max', '2.75');
    await expect(slider).toHaveAttribute('step', '0.1');
    await expect(slider).toHaveAttribute('aria-valuenow', '0.55');
    await expect(
      page.getByRole('spinbutton', { name: 'Angle' })
    ).toBeDisabled();
    const range = page.locator('[data-slot=slider-range]').first();

    const css = await range.evaluate((el) => [
      getComputedStyle(el).backgroundColor,
      el.getBoundingClientRect().height,
    ]);

    assert.deepEqual(css, [
      theme === 'light' ? 'rgb(3, 108, 99)' : 'rgb(99, 223, 200)',
      6,
    ]);
    await expect(entry.locator('..')).toHaveCSS('height', '36px');

    const view = await page.screenshot({
      animations: 'disabled',
      path: join(workspace, 'qa-artifacts', `${kind}-${theme}.png`),
    });

    const localTheme = await page.addStyleTag({
      content: '[data-slot="slider-field"]:first-child { --primary: #8656d9; }',
    });

    await expect(range).toHaveCSS('background-color', 'rgb(134, 86, 217)');
    await expect(page.locator('[data-slot=slider-range]').nth(1)).toHaveCSS(
      'background-color',
      String(css[0])
    );
    await localTheme.evaluate((el) => el.remove());
    await expect(range).toHaveCSS('background-color', String(css[0]));
    await entry.fill('1.44');
    await entry.press('Enter');
    await expect(output).toHaveText('{"value":1.45,"commits":[1.45]}');
    await slider.press('ArrowDown');
    await expect(entry).toHaveValue('1.35');
    const track = page.locator('[data-slot=slider-track]').first();
    const { x, y, width } = await track.boundingBox();
    await page.mouse.move(x + width * 0.65, y + 2);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.2, y + 2, { steps: 10 });
    await expect(output).toHaveText('{"value":-0.45,"commits":[1.45,1.35]}');
    await page.mouse.up();
    await expect(output).toHaveText(
      '{"value":-0.45,"commits":[1.45,1.35,-0.45]}'
    );
    await page.getByRole('button', { name: /Reset Exposure/u }).click();
    await expect(output).toHaveText(
      '{"value":0.55,"commits":[1.45,1.35,-0.45,0.55]}'
    );
    await page.getByRole('slider', { name: 'Roughness' }).press('End');
    await expect(
      page.getByRole('spinbutton', { name: 'Roughness' })
    ).toHaveValue('100');

    const scrub = async (name) => {
      const grip = page
        .locator('[data-slot=slider-label]')
        .filter({ hasText: name });

      const box = await grip.boundingBox();
      await page.mouse.move(box.x + 12, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + 19, box.y + box.height / 2, { steps: 5 });
    };

    await scrub('Exposure');
    await expect(output).toHaveText(
      '{"value":1.25,"commits":[1.45,1.35,-0.45,0.55]}'
    );
    await page.mouse.up();
    await expect(output).toHaveText(
      '{"value":1.25,"commits":[1.45,1.35,-0.45,0.55,1.25]}'
    );
    await scrub('Size');
    await page.mouse.up();
    const size = page.getByRole('spinbutton', { name: 'Size' });
    const sizeSlider = page.getByRole('slider', { name: 'Size' });
    await expect(size).toHaveValue('70');

    // Both the numeric and native range inputs must reach the shorter last step.
    async function checkSizeKey(key, value) {
      await sizeSlider.press(key);
      await expect(size).toHaveValue(value);
      await expect(sizeSlider).toHaveValue(value);
    }

    await checkSizeKey('End', '100');
    await checkSizeKey('ArrowLeft', '98');
    await checkSizeKey('ArrowRight', '100');
    await checkSizeKey('PageDown', '35');
    await checkSizeKey('Home', '0');

    const lastTrack = page
      .getByRole('group', { name: 'Size', exact: true })
      .locator('[data-slot=slider-track]');

    const rect = await lastTrack.boundingBox();
    await page.mouse.click(rect.x + rect.width - 0.5, rect.y + rect.height / 2);
    await expect(sizeSlider).toHaveValue('100');
    await expect(size).toHaveValue('100');
    await expect(
      page.getByRole('button', { name: 'Choose Disabled color' })
    ).toBeDisabled();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Choose Base color' }).click();
    const panel = page.getByRole('dialog', { name: 'Base color' });
    await expect(
      panel.getByRole('heading', { name: 'Base color' })
    ).toHaveCount(1);
    const area = panel.locator('[data-slot=color-area]');
    await expect(area).toBeVisible();
    await expect(panel).toHaveCSS(
      'background-color',
      theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(24, 24, 27)'
    );
    await panel.getByText('RGB channels').click();
    await page.mouse.move(0, 0);
    // Opening RGB can move a slider thumb under the pointer.
    // Wait for its hover transition to finish before comparing the sheets.
    await expect(
      panel.getByRole('spinbutton', { name: 'Blue' })
    ).toBeInViewport({ ratio: 1 });
    await page.evaluate(async () => {
      await Promise.allSettled(
        document.getAnimations().map((animation) => animation.finished)
      );
      await new Promise((painted) =>
        requestAnimationFrame(() => requestAnimationFrame(painted))
      );
    });

    const picker = await page.screenshot({
      animations: 'disabled',
      path: join(workspace, 'qa-artifacts', `${kind}-color-${theme}.png`),
    });

    const colors = page.getByTestId('colors');
    const plane = await area.boundingBox();
    assert.ok(plane.width > 300 && plane.height > 70);
    await page.mouse.move(plane.x + 25, plane.y + 14);
    await page.mouse.down();
    await page.mouse.move(plane.x + 135, plane.y + 43, { steps: 6 });
    const field = panel.getByRole('textbox', { name: 'Hex color' });
    const next = await field.inputValue();
    assert.notEqual(next, '#38968B');
    await expect(colors).toHaveText(
      JSON.stringify({ color: next, colors: [] })
    );
    await page.mouse.up();
    await expect(colors).toHaveText(
      JSON.stringify({ color: next, colors: [next] })
    );
    await panel.getByRole('button', { name: '#355CCC' }).click();
    await expect(panel.getByRole('spinbutton', { name: 'Blue' })).toHaveValue(
      '204'
    );
    await panel.getByRole('slider', { name: 'Red' }).press('End');
    await expect(colors).toHaveText(
      JSON.stringify({ color: '#FF5CCC', colors: [next, '#355CCC', '#FF5CCC'] })
    );
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await page.setViewportSize({ width: 1100, height: 760 });
    await page.getByRole('button', { name: 'Choose Base color' }).click();
    await expect(field).toHaveValue('#FF5CCC');
    await expect(panel.getByRole('slider', { name: 'Hue' })).toHaveAttribute(
      'max',
      '360'
    );
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    const gain = page.getByRole('slider', { name: 'Gain' });
    await expect(page.locator('[data-slot="slider-tick"]')).toHaveCount(7);
    await gain.press('ArrowRight');
    await expect(page.getByRole('spinbutton', { name: 'Gain' })).toHaveValue(
      '1.0'
    );
    await expect(gain).toHaveAttribute('aria-valuetext', '1 EV');
    const strength = page.getByRole('slider', { name: 'Strength' });
    await expect(strength).toHaveAttribute('name', 'strength');
    await expect(
      page.getByRole('spinbutton', { name: 'Strength' })
    ).toHaveCount(0);
    await expect(strength).toHaveAttribute('aria-valuetext', '42%');
    await strength.press('End');
    await expect(strength).toHaveValue('100');
    await expect(page.locator('[data-slot="slider-value"]')).toHaveText('100%');
    await page.getByRole('button', { name: 'Reset Strength to 42%' }).click();
    await expect(strength).toHaveValue('42');
    await page.setViewportSize({ width: 390, height: 430 });
    await page.goto(`${url}?presets`);
    const jade = page.getByRole('button', { name: 'Jade' });
    const bronze = page.getByRole('button', { name: 'Bronze' });
    const selected = page.getByRole('radio', { name: 'Jade' });
    await expect(jade).toHaveAccessibleDescription('Cool ceramic');
    await expect(page.getByRole('button', { name: 'Stone' })).toBeDisabled();
    await jade.focus();
    await expect(bronze).toHaveAttribute('aria-current', 'true');
    await jade.press('Enter');
    await expect(selected).toBeChecked();
    await expect(jade).toHaveAttribute('aria-current', 'true');
    await expect(jade.locator('[data-slot="preset-thumbnail"]')).toHaveCSS(
      'box-shadow',
      theme === 'light' ? /rgb\(3, 108, 99\)/u : /rgb\(99, 223, 200\)/u
    );
    await selected.press('ArrowLeft');
    await expect(bronze).toHaveAttribute('aria-current', 'true');

    const presets = await page.screenshot({
      animations: 'disabled',
      path: join(workspace, 'qa-artifacts', `${kind}-presets-${theme}.png`),
    });

    const inspector = await verifyInspector(page, { kind, url }, theme);
    const appearance = await verifyTheme(page, { kind, url }, theme);
    const studio = await verifyStudio(page, { kind, url }, theme);
    assert.deepEqual(errors, []);

    return { view, picker, presets, inspector, appearance, studio };
  } finally {
    await page.close();
  }
}

console.log(`Installing clean consumers in ${root}`);

try {
  for (const config of [
    'apps/docs/components.json',
    'tests/consumers/fixture/components.json',
  ]) {
    const settings = JSON.parse(readFileSync(join(workspace, config), 'utf8'));
    assert.equal(settings.style, 'base-vega', config);
    assert.equal(settings.tailwind.baseColor, 'neutral', config);
  }

  const npm = install('npm');
  const local = install('registry');
  // A partial raster can dither the same gradient differently across tiles.
  // Repaint whole tiles for a byte-for-byte comparison of both installs.
  const browser = await chromium.launch({ args: ['--disable-partial-raster'] });

  try {
    await Promise.all(
      ['dark', 'light'].map(async (theme) => {
        const [packed, installed] = await Promise.all([
          exercise(browser, theme, { kind: 'npm', url: npm }),
          exercise(browser, theme, { kind: 'registry', url: local }),
        ]);

        assert.ok(
          packed.view.equals(installed.view),
          `${theme} field screenshots differ`
        );
        assert.ok(
          packed.picker.equals(installed.picker),
          `${theme} picker screenshots differ`
        );
        assert.ok(
          packed.presets.equals(installed.presets),
          `${theme} preset screenshots differ`
        );
        assert.ok(
          packed.studio.equals(installed.studio),
          `${theme} studio screenshots differ`
        );
        assert.ok(
          packed.inspector.equals(installed.inspector),
          `${theme} inspectors differ`
        );
        assert.ok(
          packed.appearance.equals(installed.appearance),
          `${theme} theme switchers differ`
        );
        console.log(
          `${theme} fields, picker, presets, inspector, theme switcher and studio controls match pixel for pixel. Types, label drag, colour edits, commit, keys and reset passed.`
        );
      })
    );
    verifyIndividualItems();
    installCatalog('registry');

    for (const { name } of items) {
      const libraryTypes = join(
        root,
        'npm/node_modules/@surge-studio/spark/dist',
        `${name}.d.ts`
      );

      const localTypes = join(
        root,
        'registry/types',
        componentFolder(name),
        `${name}.d.ts`
      );

      assert.equal(
        publicTypes(libraryTypes),
        publicTypes(localTypes),
        `${name} declarations differ between installs`
      );
    }

    console.log(
      `All ${items.length} component declarations match in npm and the Base UI Vega registry install.`
    );
    await Promise.all([
      verifyComboboxHydration(browser, 'npm'),
      verifyComboboxHydration(browser, 'registry'),
    ]);

    const [packaged, editable] = await Promise.all([
      verifyFoundation(browser, 'npm'),
      verifyFoundation(browser, 'registry'),
    ]);

    for (const [index, pixels] of packaged.entries()) {
      assert.ok(
        pixels.equals(editable[index]),
        'Foundation screenshots differ'
      );
    }

    console.log(
      'Foundation examples match pixel for pixel in both themes. Checked mixed selection, command search and vertical carousel keyboard handling in both installs.'
    );
    await verifyMenu(browser, 'npm');
    await verifyMenu(browser, 'registry');
  } finally {
    await browser.close();
  }
} finally {
  if (!process.env.KEEP_CONSUMERS) {
    rmSync(root, { recursive: true, force: true });
  }
}
