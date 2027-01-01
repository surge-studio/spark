import { expect, test } from '@playwright/test';

import {
  groups,
  projects,
  studio,
} from '../../packages/registry/registry/default/surge-menu/surge-menu-projects';

test('the project directory links only live apps and returns to the existing edit', async ({
  page,
  context,
}) => {
  const ids = Object.values(groups).flat();
  expect(ids.toSorted()).toEqual(Object.keys(projects).toSorted());

  for (const id of ids) {
    expect(new URL(projects[id].url).protocol).toBe('https:');
  }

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
    anchors.map((link) => {
      if (!(link instanceof HTMLAnchorElement)) {
        throw new Error('Expected a native link for each external project');
      }

      return [link.href, link.target, link.relList.contains('noopener')];
    })
  );

  const urls = ids
    .filter((key) => key !== 'spark')
    .map((key) => projects[key].url);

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

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [844, 390],
]) {
  test(`the project menu fits ${width} × ${height} without clipping`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/docs');
    await page
      .getByRole('button', { name: 'Surge projects', exact: true })
      .click();
    const dialog = page.getByRole('dialog', { name: 'Surge projects' });
    await expect(dialog).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    const metrics = await dialog.getByRole('navigation').evaluate((nav) => ({
      x: nav.scrollWidth - nav.clientWidth,
      y: nav.scrollHeight - nav.clientHeight,
      clipped: [...nav.querySelectorAll('.name, .detail')].some(
        (label) => label.scrollWidth > label.clientWidth
      ),
      heights: [...nav.querySelectorAll('a.project')].map(
        (link) => link.getBoundingClientRect().height
      ),
    }));

    expect(metrics.x).toBe(0);
    expect(metrics.y).toBe(0);
    expect(metrics.clipped).toBe(false);
    expect(Math.min(...metrics.heights)).toBeGreaterThanOrEqual(44);
    await (width < 580
      ? dialog.getByRole('button', { name: 'Close projects' }).click()
      : page.keyboard.press('Escape'));
    await expect(dialog).toBeHidden();
  });
}
