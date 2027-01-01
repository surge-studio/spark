import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

import {
  groups,
  projects,
  studio,
} from '../../packages/registry/registry/default/surge-menu/surge-menu-projects';

async function openDirectory(page: Page) {
  await page.goto('/docs');

  const trigger = page.getByRole('button', {
    name: 'Surge projects',
    exact: true,
  });

  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Surge projects' });
  await expect(dialog).toBeVisible();

  return { trigger, dialog };
}

test('the guide shows only the default grid and a wrapped logo', async ({
  page,
}) => {
  await page.goto('/components/surge-menu');
  const preview = page.locator('[data-preview="example"]');

  const grid = preview.getByRole('button', {
    name: 'Surge projects, dot grid',
  });

  const logo = preview.getByRole('button', { name: 'Surge projects, logo' });
  await expect(preview.getByRole('button')).toHaveCount(2);
  await expect(grid.locator('circle')).toHaveCount(9);
  await expect(grid.locator('svg')).toHaveCSS('width', '24px');
  await expect(grid.locator('svg')).toHaveCSS('height', '24px');
  await expect(logo.locator('svg')).toHaveCSS('width', '20px');
  const dialog = page.getByRole('dialog', { name: 'Surge projects' });

  async function checkTrigger(trigger: Locator) {
    await expect(trigger).toHaveCSS('width', '40px');
    await expect(trigger).toHaveCSS('height', '40px');
    const artwork = trigger.locator('svg');
    await expect(artwork).toHaveCount(1);
    const initial = await artwork.evaluate((svg) => svg.outerHTML);
    await trigger.hover();
    await trigger.press('Enter');
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(await artwork.evaluate((svg) => svg.outerHTML)).toBe(initial);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }

  await checkTrigger(grid);
  await checkTrigger(logo);

  const props = page.getByRole('table', { name: 'Surge Menu properties' });
  await expect(props.locator('tbody td:first-child')).toHaveText([
    'children',
    'label',
    'current',
    'align',
    'className, style',
    'panelClassName',
  ]);
  const code = page.getByRole('tabpanel').locator('pre');
  await expect(code.last()).toContainText("from '@/components/surge-logo'");
  await page.getByRole('tab', { name: 'npm package' }).click();
  await expect(code.last()).toContainText("from '@surge-studio/spark'");
  await expect(code.last()).toContainText('<SurgeLogo variant="symbol"');
});

test('the project directory links every launch and returns to the existing edit', async ({
  page,
  context,
}) => {
  const ids = Object.values(groups).flat();
  expect(ids.toSorted()).toEqual(Object.keys(projects).toSorted());

  const tools = [
    'Spark',
    'Textures',
    'Skies',
    'Buildings',
    'Weapons',
    'Jellybeans',
    'Trees',
    'Rocks',
    'Grass',
    'Water',
  ];

  expect(
    Object.fromEntries(ids.map((id) => [projects[id].name, projects[id].url]))
  ).toEqual({
    ...Object.fromEntries(
      tools.map((name) => [name, `https://${name.toLowerCase()}.surge.studio/`])
    ),
    'Free Game Assets': 'https://www.freegameassets.com/',
    Temploid: 'https://temploid.com/',
    'EV Native': 'https://www.evnative.com/',
  });
  await page.goto('/editor');
  await page.getByRole('button', { name: 'Open editor', exact: true }).click();
  const roughness = page.getByRole('spinbutton', { name: 'Roughness' });
  await roughness.fill('74');
  await roughness.press('Enter');
  const open = page.getByRole('button', { name: 'Surge projects' });
  const dialog = page.getByRole('dialog', { name: 'Surge projects' });
  await open.click();
  const directory = dialog.getByRole('navigation');
  await expect(directory.getByRole('heading')).toHaveText([
    'Play',
    'Create',
    'Discover',
  ]);
  const sections = directory.getByRole('list');
  await expect(sections).toHaveCount(3);
  await expect(sections.first().locator('.name')).toHaveText(['Temploid']);
  await expect(sections.nth(1).getByRole('listitem')).toHaveCount(9);
  await expect(sections.last().locator('.name')).toHaveText([
    'Free Game Assets',
    'Spark',
    'EV Native',
  ]);
  await expect(
    directory
      .getByRole('link', { name: 'Free Game Assets', exact: true })
      .locator('.detail')
  ).toHaveText('Art, audio and tools');
  await expect(directory.locator('.project .name')).toHaveText(
    ids.map((key) => projects[key].name)
  );
  await expect(
    directory.locator('.project:not(a, button[aria-current])')
  ).toHaveCount(0);

  const links = await dialog.getByRole('link').evaluateAll((anchors) =>
    anchors.map((link) => {
      if (!(link instanceof HTMLAnchorElement)) {
        throw new Error('Project links must use native anchors');
      }

      return [link.href, link.target, link.relList.contains('noopener')];
    })
  );

  const urls = ids.flatMap((key) =>
    key === 'spark' ? [] : [projects[key].url]
  );

  expect(links).toEqual(
    [...urls, studio.url].map((url) => [url, '_blank', true])
  );
  const back = dialog.getByRole('button', { name: 'Return to Spark' });
  await expect(back).toHaveAttribute('aria-current', 'location');
  await back.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await expect(roughness).toHaveValue('74');

  // Keep the test offline and still exercise native new-tab behaviour.
  await context.route(projects.skies.url, (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<title>Skies</title>',
    })
  );
  await open.click();
  const skies = dialog.getByRole('link', { name: 'Skies', exact: true });
  await expect(skies).toHaveAccessibleDescription(
    /Clouds, weather and light.*Opens in a new tab/u
  );
  const opened = page.waitForEvent('popup');
  await skies.click();
  const popup = await opened;
  await expect(popup).toHaveTitle('Skies');
  expect(await popup.evaluate(() => window.opener === null)).toBe(true);
  await popup.close();
  await expect(dialog).toBeHidden();
  await expect(roughness).toHaveValue('74');
});

test('the arrow keys follow the desktop layout and Escape closes the menu', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { trigger, dialog } = await openDirectory(page);
  const directory = dialog.getByRole('navigation');
  await expect(directory).toBeFocused();
  await expect(dialog.getByRole('searchbox')).toHaveCount(0);
  await expect(dialog.locator('input')).toHaveCount(0);

  async function move(key: string, name: string) {
    await page.keyboard.press(key);
    await expect(
      directory.getByRole('link', { name, exact: true })
    ).toBeFocused();
  }

  await move('ArrowDown', 'Temploid');
  await move('ArrowRight', 'Skies');
  await move('ArrowRight', 'Water');
  await move('ArrowDown', 'Grass');
  await move('ArrowLeft', 'Trees');
  await move('ArrowRight', 'Grass');
  await move('ArrowDown', 'Textures');
  await move('ArrowDown', 'Buildings');
  await move('ArrowLeft', 'Weapons');
  await move('ArrowDown', 'Jellybeans');
  await move('Home', 'Temploid');
  await move('ArrowRight', 'Skies');
  await move('ArrowDown', 'Trees');
  await move('ArrowLeft', 'Free Game Assets');
  await move('End', 'EV Native');
  await move('Home', 'Temploid');
  await move('ArrowDown', 'Free Game Assets');
  await page.keyboard.press('ArrowDown');
  await expect(
    directory.getByRole('button', { name: 'Return to Spark' })
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(directory).toBeFocused();

  const scan = await new AxeBuilder({ page })
    .include('[data-surge-menu]')
    .analyze();

  expect(scan.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('the phone sheet keeps the close button visible while scrolling and reopens at the top', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { dialog, trigger } = await openDirectory(page);
  const first = dialog.getByRole('link', { name: 'Temploid' });
  const last = dialog.getByRole('link', { name: 'EV Native' });
  const close = dialog.getByRole('button', { name: 'Close projects' });
  await page.keyboard.press('ArrowDown');
  await expect(first).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(dialog.getByRole('link', { name: 'Skies' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('link', { name: 'Water' })).toBeFocused();
  await page.setViewportSize({ width: 390, height: 360 });
  await expect(dialog).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('End');
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport({ ratio: 1 });
  await expect(first).not.toBeInViewport();
  await expect(close).toBeInViewport({ ratio: 1 });
  await close.click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(first).toBeInViewport({ ratio: 1 });
  await expect(last).not.toBeInViewport();
});

for (const [width, height] of [
  [320, 568],
  [375, 667],
  [390, 844],
  [580, 390],
  [646, 720],
  [760, 800],
  [768, 1024],
  [844, 390],
]) {
  test(`the project menu fits ${width} × ${height} without clipping`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { dialog } = await openDirectory(page);
    await expect(dialog).toBeInViewport({ ratio: 1 });
    await page.evaluate(() => document.fonts.ready);

    const metrics = await dialog.getByRole('navigation').evaluate((nav) => ({
      x: nav.scrollWidth - nav.clientWidth,
      y: nav.scrollHeight - nav.clientHeight,
      subtitles: [...nav.querySelectorAll('.detail')].flatMap((label) =>
        label.clientHeight > 0
          ? [label.closest('[data-project]')?.getAttribute('data-project')]
          : []
      ),
      clipped: [...nav.querySelectorAll('.name, .detail')].flatMap((label) => {
        const lineHeight = Number.parseFloat(
          getComputedStyle(label).lineHeight
        );

        const clipped =
          label.scrollWidth > label.clientWidth ||
          label.clientHeight > lineHeight + 1;

        return clipped ? [label.textContent] : [];
      }),
      heights: [...nav.querySelectorAll('.project')].map(
        (link) => link.getBoundingClientRect().height
      ),
    }));

    expect(metrics.x).toBe(0);
    expect(metrics.y).toBe(0);
    expect(metrics.clipped).toEqual([]);
    expect(metrics.subtitles).toEqual(['temploid', 'assets', 'spark', 'ev']);
    expect(metrics.heights).toHaveLength(13);
    expect(Math.min(...metrics.heights)).toBeGreaterThanOrEqual(44);
    const create = dialog.locator('[data-group="Create"] ul');
    const last = create.locator('.project').last();
    expect((await last.boundingBox())?.width).toBeCloseTo(
      (await create.boundingBox())!.width
    );

    if (width < 580) {
      const discover = dialog.locator('[data-group="Discover"] ul');

      const [assets, spark, ev] = await discover
        .getByRole('listitem')
        .evaluateAll((items) =>
          items.map((item) => item.getBoundingClientRect().toJSON())
        );

      expect(assets.width).toBeCloseTo((await discover.boundingBox())!.width);
      expect(assets.bottom).toBeLessThanOrEqual(spark.top);
      expect(spark.top).toBe(ev.top);
      expect(spark.right).toBeLessThanOrEqual(ev.left);
    }

    await (width < 580
      ? dialog.getByRole('button', { name: 'Close projects' }).click()
      : page.keyboard.press('Escape'));
    await expect(dialog).toBeHidden();
  });
}
