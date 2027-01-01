import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import registry from '../../packages/registry/registry.json';
import spark from '../../packages/ui/package.json';

const publicPages = [
  '/',
  '/docs',
  '/components',
  ...registry.items.map(({ name }) => `/components/${name}`),
] as const;

for (const path of publicPages) {
  test(`${path} has no automatically detectable accessibility violations`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(page.locator('h1, h2').first()).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test.describe('server-rendered catalogue', () => {
  test.use({ javaScriptEnabled: false });

  test('preview switches have names before hydration', async ({ page }) => {
    await page.goto('/components');

    const toggle = (name: string) =>
      page.getByRole('switch', { name, exact: true });

    await expect(toggle('Inline layout')).toBeVisible();
    await expect(toggle('Show grid')).toBeVisible();
  });
});

test('the dot grid switches projects and the separate Spark bolt goes home', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/editor');
  await page.getByRole('button', { name: 'Open editor', exact: true }).click();
  const header = page.locator('header');
  const home = header.getByRole('link', { name: 'Spark homepage' });
  const button = header.getByRole('button', { name: 'Surge projects' });
  const grid = button.locator('[data-surge-trigger] circle');
  const bolt = home.locator('svg.lucide-zap');
  await expect(grid).toHaveCount(9);
  await expect(bolt).toHaveAttribute('fill', 'currentColor');
  await expect(home).toHaveText('Spark');
  await page.evaluate(() => document.fonts.ready);

  async function checkWidth(width: number) {
    await page.setViewportSize({ width, height: 740 });
    const link = await home.boundingBox();

    const theme = await header
      .getByRole('button', { name: 'Dark mode' })
      .boundingBox();

    expect(link!.width).toBeGreaterThan(50);
    expect(theme!.x - link!.x - link!.width).toBeGreaterThanOrEqual(8);
  }

  await checkWidth(320);
  await checkWidth(344);
  await checkWidth(390);
  await checkWidth(420);
  await checkWidth(480);
  await checkWidth(640);
  await button.press('Enter');
  const menu = page.getByRole('dialog', { name: 'Surge projects' });
  await expect(menu).toBeVisible();
  await expect(menu.locator('[aria-current="location"]')).toHaveAttribute(
    'data-project',
    'spark'
  );
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await expect(page).toHaveURL(/\/editor$/u);
  await home.click();
  await expect(page).toHaveURL(/\/$/u);
  await expect(grid).toHaveCount(9);
  await expect(bolt).toBeVisible();
});

test('the setup guide specifies Base UI and Vega for a new project', async ({
  page,
}) => {
  await page.goto('/docs');

  const setup = page.locator('section').filter({
    has: page.getByRole('heading', { name: 'Set up your project' }),
  });

  await expect(setup.locator('code')).toContainText(
    'shadcn@latest init --base base --preset vega'
  );
  await setup.getByRole('button', { name: 'npm', exact: true }).click();
  await expect(setup.locator('code')).toHaveText(
    'npx shadcn@latest init --base base --preset vega'
  );
});

test('Vega primitives preserve keyboard values and expose one thumb per position', async ({
  page,
}) => {
  await page.goto('/components/slider');
  const thumb = page.getByRole('slider', { name: 'Size' });
  await expect(page.getByRole('slider')).toHaveCount(1);
  await expect(thumb).toHaveValue('40');
  await thumb.press('ArrowRight');
  await expect(thumb).toHaveValue('42');
  await page.goto('/components/tabs');
  const surface = page.getByRole('tab', { name: 'Surface', exact: true });
  const lighting = page.getByRole('tab', { name: 'Lighting', exact: true });
  const size = page.getByRole('spinbutton', { name: 'Roughness' });
  await size.fill('65');
  await size.press('Enter');
  await surface.press('ArrowRight');
  await expect(lighting).toBeFocused();
  await lighting.press('Enter');
  await expect(
    page.getByRole('spinbutton', { name: 'Exposure' })
  ).toBeVisible();
  await expect(size).toBeHidden();
  await surface.click();
  await expect(size).toHaveValue('65');
});

test('component install commands switch package managers and copy', async ({
  page,
}) => {
  await page.goto('/components/pixel-loader');

  const packageManagerGroup = page.getByRole('group', {
    name: 'Package manager',
  });

  await packageManagerGroup
    .getByRole('button', { name: 'npm', exact: true })
    .click();
  const registryUrl = new URL('/r/pixel-loader.json', page.url());
  await expect(page.locator('code:not(pre code)')).toHaveText(
    `npx shadcn@latest add ${registryUrl.href}`
  );

  await page.getByRole('button', { name: 'Copy command' }).click();
  await expect(
    page.getByRole('button', { name: 'Command copied' })
  ).toBeVisible();
});

test('the catalogue filters working previews and links both install methods to the editor', async ({
  page,
}) => {
  await page.goto('/components');

  const currentSection = page
    .getByRole('navigation', { name: 'Primary navigation' })
    .getByRole('link', { name: 'Components' });

  await expect(currentSection).toHaveAttribute('aria-current', 'page');
  await expect(
    page.getByRole('link', { name: 'Open editor', exact: true })
  ).toHaveAttribute('href', '/editor');
  await page
    .getByRole('button', { name: 'Studio controls', exact: true })
    .click();
  await expect(page.getByRole('link', { name: 'Pixel Loader' })).toHaveCount(0);
  await page
    .getByRole('searchbox', { name: 'Search components' })
    .fill('slider');
  await page.getByRole('slider', { name: 'Rotation' }).press('ArrowRight');
  await expect(page.getByText('Committed 45.5°')).toBeVisible();
  await page.getByRole('link', { name: 'Slider Field' }).click();
  await page.waitForURL('**/components/slider-field');
  await expect(currentSection).toHaveAttribute('aria-current', 'location');
  const registryPanel = page.getByRole('tabpanel', { name: 'shadcn CLI' });
  await expect(registryPanel.locator('pre')).toContainText(
    '@/components/ui/slider-field'
  );
  await page.getByRole('tab', { name: 'npm package' }).click();
  const packagePanel = page.getByRole('tabpanel', { name: 'npm package' });
  const example = packagePanel.locator('section pre');
  const release = `${spark.name}@${spark.version}`;

  async function checkInstall(manager: string) {
    await packagePanel
      .getByRole('button', { name: manager, exact: true })
      .click();
    const command = `${manager} ${manager === 'npm' ? 'install' : 'add'} ${release}`;
    await expect(packagePanel.locator('code:not(pre code)')).toHaveText(
      command
    );
    await packagePanel.getByRole('button', { name: 'Copy command' }).click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(command);
  }

  await checkInstall('pnpm');
  await checkInstall('npm');
  await checkInstall('yarn');
  await checkInstall('bun');
  await expect(
    packagePanel.getByRole('link', { name: `Spark ${spark.version}` })
  ).toHaveAttribute(
    'href',
    `https://www.npmjs.com/package/${spark.name}/v/${spark.version}`
  );
  await packagePanel
    .getByRole('button', { name: 'Copy stylesheet import' })
    .click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("@import '@surge-studio/spark/tailwind.css';");
  await expect(example).toContainText("from '@surge-studio/spark'");
  await packagePanel.getByRole('button', { name: 'Copy example' }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toEqual(await example.textContent());
  await page.getByRole('link', { name: 'Try in the editor' }).click();
  await expect(page).toHaveURL(/\/editor$/u);
  await expect(
    page.getByRole('heading', { name: 'Material presets' })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Verdigris', exact: true }).click();
  await expect(page.getByRole('slider', { name: 'Roughness' })).toBeVisible();
});

test('phone installation examples leave space for copying without horizontal scroll', async ({
  page,
}) => {
  await page.goto('/components/surge-menu');
  await page.getByRole('tab', { name: 'npm package' }).click();
  const panel = page.getByRole('tabpanel', { name: 'npm package' });
  await panel.getByRole('button', { name: 'npm', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);

  async function checkLayout(width: number) {
    await page.setViewportSize({ width, height: 844 });

    const results = await panel
      .locator('code:not(pre code), pre')
      .evaluateAll((blocks) =>
        blocks.map((block) => {
          const button = block.parentElement!.querySelector('button')!;

          return (
            block.scrollWidth <= block.clientWidth + 1 &&
            block.getBoundingClientRect().right <
              button.getBoundingClientRect().left
          );
        })
      );

    expect(results).toEqual([true, true, true, true]);

    const pkg = panel
      .locator('code span')
      .filter({ hasText: '@surge-studio/spark' });

    await expect(pkg).toHaveText(`${spark.name}@${spark.version}`);
    expect(
      await pkg.evaluate(
        (span) =>
          span.getBoundingClientRect().height <=
          parseFloat(getComputedStyle(span).lineHeight) + 1
      )
    ).toBe(true);
  }

  await checkLayout(320);
  await checkLayout(390);
});

test('the preset guide uses one selection across grid and list', async ({
  page,
}) => {
  await page.goto('/components/preset-picker');
  const selection = page.getByRole('radio', { name: 'Bronze' });
  await selection.click();
  await page.getByRole('button', { name: 'List view' }).click();
  await expect(selection).toBeChecked();
  await expect(selection).toHaveAccessibleDescription('Metal');
  await selection.press('ArrowLeft');
  await page.getByRole('button', { name: 'Grid view' }).click();
  await expect(page.getByRole('radio', { name: 'Carrara' })).toBeChecked();
});

test('a narrow field guide keeps the value when switching layouts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/components/slider-field');
  const field = page.getByRole('group', { name: 'Rotation' });
  const angle = field.getByRole('spinbutton');
  await expect(field).toHaveAttribute('data-layout', 'stacked');
  await angle.fill('72.5');
  await angle.press('Enter');
  await page.getByRole('switch', { name: 'Inline layout' }).click();
  await expect(field).toHaveAttribute('data-layout', 'inline');
  await expect(angle).toHaveValue('72.5');
  await expect(page.getByText('Committed 72.5°')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const label = await field.locator('label').boundingBox();
  expect(label!.height).toBeLessThanOrEqual(36);
  expect(
    await field.evaluate((node) => node.scrollWidth - node.clientWidth)
  ).toBe(0);
});

test('the notched slider snaps clicks, keys and typed values to the same half stops', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/components/slider-field');
  const demo = page.locator('#filled');
  const exposure = demo.getByRole('group', { name: 'Exposure', exact: true });
  const track = exposure.locator('[data-slot=slider-track]');
  const input = exposure.getByRole('spinbutton');
  const slider = exposure.getByRole('slider');
  const ticks = track.locator('[data-slot=slider-tick]');
  await expect(ticks).toHaveCount(7);
  await track.scrollIntoViewIfNeeded();
  const rect = await track.boundingBox();
  await page.mouse.click(
    rect!.x + rect!.width * 0.23,
    rect!.y + rect!.height / 2
  );
  await expect(slider).toHaveValue('-1');
  await expect(input).toHaveValue('-1.0');
  await slider.press('ArrowRight');
  await expect(input).toHaveValue('-0.5');
  await input.fill('1.35');
  await input.press('Enter');
  await expect(slider).toHaveValue('1.5');
  await expect(slider).toHaveAttribute('aria-valuetext', '1.5 EV');
  await slider.press('Home');
  await expect(input).toHaveValue('-2.0');
  await slider.press('End');
  await expect(input).toHaveValue('2.0');
  await demo.getByRole('button', { name: 'Reset Exposure to 0.5 EV' }).click();
  await expect(input).toHaveValue('0.5');
  await expect(demo.getByRole('slider', { name: 'Metallic' })).toHaveValue(
    '68'
  );
  await expect(demo.getByRole('spinbutton', { name: 'Metallic' })).toHaveCount(
    0
  );
});

test('the colour example renders and resets both material colours', async ({
  page,
}) => {
  await page.goto('/components/color-field');
  const preview = page.locator('[data-preview=example]');
  const canvas = preview.locator('canvas');

  const pixels = () =>
    canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());

  await expect
    .poll(() =>
      canvas.evaluate(
        (el: HTMLCanvasElement) =>
          el.getContext('2d')!.getImageData(96, 96, 1, 1).data[3]
      )
    )
    .toBeGreaterThan(0);
  const initial = await pixels();

  async function changeAndReset(name: string, value: string) {
    const input = preview.getByRole('textbox', { name, exact: true });
    await input.fill(value);
    await input.press('Enter');
    await expect(input).toHaveValue(`#${value}`);
    await expect.poll(async () => (await pixels()) !== initial).toBe(true);
    await preview
      .getByRole('button', { name: new RegExp(`Reset ${name}`, 'u') })
      .click();
    await expect.poll(async () => (await pixels()) === initial).toBe(true);
  }

  await changeAndReset('Base color', '3252B3');
  await changeAndReset('Flecks', 'B9C2CE');
});

test('registry and discovery endpoints are published', async ({ request }) => {
  const registryResponse = await request.get('/r/registry.json');
  const sitemapResponse = await request.get('/sitemap.xml');
  const robotsResponse = await request.get('/robots.txt');

  expect(registryResponse.ok()).toBe(true);

  const notice = {
    path: 'registry/spark.LICENSE.txt',
    type: 'registry:file',
    target: '@components/spark.LICENSE.txt',
  };

  expect((await registryResponse.json()).items).toEqual(
    registry.items.map((item) => ({ ...item, files: [...item.files, notice] }))
  );
  expect(sitemapResponse.ok()).toBe(true);
  const sitemap = await sitemapResponse.text();
  await Promise.all(
    registry.items.map(async (item) => {
      const response = await request.get(`/r/${item.name}.json`);
      expect(response.ok(), item.name).toBe(true);
      const result = await response.json();
      expect(result.name).toBe(item.name);
      expect(result.files).toHaveLength(item.files.length + 1);
      expect(result.files.at(-1)).toMatchObject({
        ...notice,
        content: expect.stringContaining('Copyright (c) 2026 Surge Studio'),
      });

      for (const file of result.files) {
        expect(file.content, file.path).toBeTruthy();
      }

      expect(sitemap).toContain(`/components/${item.name}</loc>`);
    })
  );
  expect(robotsResponse.ok()).toBe(true);
  expect(await robotsResponse.text()).toContain('/sitemap.xml');
});

test('legacy docs component routes redirect permanently', async ({
  request,
}) => {
  const response = await request.get('/docs/components/pixel-loader', {
    maxRedirects: 0,
  });

  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe('/components/pixel-loader');
});

test('the catalogue sidebar keeps category links, counts and a compact layout on phones', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components');
  const categories = page.getByRole('button', { name: 'Categories' });
  await expect(categories).toHaveAttribute('aria-expanded', 'false');
  await categories.click();
  const all = page.getByRole('button', { name: 'All components' });
  await expect(all).toContainText(String(registry.items.length));
  await page.getByRole('button', { name: 'Primitives' }).click();
  await expect(categories).toHaveAttribute('aria-expanded', 'false');
  await page
    .getByRole('searchbox', { name: 'Search components' })
    .fill('dialog');
  await expect(page).toHaveURL(/category=primitives&q=dialog/u);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Primitives' })).toBeVisible();
  await expect(
    page.getByRole('searchbox', { name: 'Search components' })
  ).toHaveValue('dialog');
  await expect(
    page.getByRole('link', { name: 'Dialog', exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Button', exact: true })
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Keyboard shortcuts' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toEqual(390);
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(categories).toBeHidden();

  const sidebar = page.getByRole('complementary', {
    name: 'Component filters',
  });

  const leftEdge = await page
    .getByRole('heading', { name: 'Primitives' })
    .boundingBox();

  const filters = await sidebar.boundingBox();
  expect(filters!.x + filters!.width).toBeLessThan(leftEdge!.x);
  await page
    .getByRole('searchbox', { name: 'Search components' })
    .fill('missing');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page).toHaveURL(/\/components$/u);
  await expect(all).toHaveAttribute('aria-pressed', 'true');
});
