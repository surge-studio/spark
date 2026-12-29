import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import {
  groups,
  projects,
  studio,
} from '../../experiments/surge-projects/projects';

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
  return {
    trigger,
    dialog,
    search: dialog.getByRole('searchbox', { name: 'Search projects' }),
  };
}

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
    'Vehicles',
    'Humans',
    'Armour',
    'HUD',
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
    Radio: 'https://radio.surge.studio/',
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
  await expect(directory.getByRole('heading')).toHaveText(Object.keys(groups));
  await expect(directory.locator('.project .name')).toHaveText(
    ids.map((key) => projects[key].name)
  );
  await expect(
    directory.locator('.project:not(a, button[aria-current])')
  ).toHaveCount(0);
  const links = await dialog.getByRole('link').evaluateAll((anchors) =>
    anchors.map((node) => {
      const link = node as HTMLAnchorElement;
      return [link.href, link.target, link.relList.contains('noopener')];
    })
  );
  const urls = ids
    .filter((key) => key !== 'spark')
    .map((key) => projects[key].url);
  expect(links).toEqual(
    [studio.url, ...urls].map((url) => [url, '_blank', true])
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
  await expect(skies).toHaveAccessibleDescription(/Opens in a new tab/u);
  const opened = page.waitForEvent('popup');
  await skies.click();
  const popup = await opened;
  await expect(popup).toHaveTitle('Skies');
  expect(await popup.evaluate(() => window.opener === null)).toBe(true);
  await popup.close();
  await expect(dialog).toBeHidden();
  await expect(roughness).toHaveValue('74');
});

test('search narrows by name, description and group with keyboard access', async ({
  page,
}) => {
  const { trigger, dialog, search } = await openDirectory(page);
  await expect(search).toBeFocused();
  const results = dialog.getByRole('navigation').getByRole('link');
  const status = dialog.getByRole('status');
  await search.fill('  CHARActer 3d ');
  await expect(status).toHaveText('2 projects found');
  await expect(results).toHaveCount(2);
  await search.press('ArrowDown');
  await expect(dialog.getByRole('link', { name: 'Humans' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(dialog.getByRole('link', { name: 'Jellybeans' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await search.fill('Environment');
  await expect(results).toHaveCount(6);
  await search.fill('armor');
  await expect(results).toHaveAccessibleName('Armour');
  await search.fill('no such project');
  await expect(status).toHaveText('No projects found');
  await search.press('Enter');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Clear search' }).click();
  await expect(search).toBeFocused();
  await expect(results).toHaveCount(17);
  await search.fill('spark');
  await search.press('Enter');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(search).toHaveValue('');
  await expect(results).toHaveCount(17);
  const scan = await new AxeBuilder({ page })
    .include('[data-surge-menu]')
    .analyze();
  expect(scan.violations).toEqual([]);
});

test('the phone sheet keeps search in place and stays inside a shorter viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { dialog, search, trigger } = await openDirectory(page);
  await expect(search).not.toBeFocused();
  const top = (await search.boundingBox())!.y;
  await search.fill('ui');
  expect(Math.abs((await search.boundingBox())!.y - top)).toBeLessThan(1);
  await expect(dialog.getByRole('status')).toHaveText('2 projects found');
  await page.setViewportSize({ width: 390, height: 360 });
  await search.fill('s');
  await expect(dialog).toBeInViewport({ ratio: 1 });
  await search.press('ArrowUp');
  await expect(
    dialog.getByRole('navigation').getByRole('link').last()
  ).toBeFocused();
  await expect(search).toBeInViewport({ ratio: 1 });
  await dialog.getByRole('button', { name: 'Close projects' }).click();
  await expect(trigger).toBeFocused();
});

for (const [width, height] of [
  [320, 568],
  [390, 844],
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
      clipped: [...nav.querySelectorAll('.name, .detail')]
        .filter(
          (label) =>
            label.scrollWidth > label.clientWidth ||
            label.clientHeight >
              Number.parseFloat(getComputedStyle(label).lineHeight) + 1
        )
        .map((label) => label.textContent),
      heights: [...nav.querySelectorAll('.project')].map(
        (link) => link.getBoundingClientRect().height
      ),
    }));
    expect(metrics.x).toBe(0);
    expect(metrics.y).toBe(0);
    expect(metrics.clipped).toEqual([]);
    expect(metrics.heights).toHaveLength(18);
    expect(Math.min(...metrics.heights)).toBeGreaterThanOrEqual(44);
    await (width < 580
      ? dialog.getByRole('button', { name: 'Close projects' }).click()
      : page.keyboard.press('Escape'));
    await expect(dialog).toBeHidden();
  });
}
