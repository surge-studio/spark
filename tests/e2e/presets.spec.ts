import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

const search = (page: Page) =>
  page.getByRole('searchbox', { name: 'Search materials' });

const gallery = (page: Page) =>
  page.getByRole('group', { name: 'Material presets', exact: true });

const roughness = (page: Page) =>
  page.getByRole('spinbutton', { name: 'Roughness' });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/editor');
});

test('the preset gallery opens on the first visit and the editor groups view controls at the bottom', async ({
  page,
}) => {
  const header = page.getByRole('banner');
  await expect(header).toContainText('UI for creative tools');
  const docs = header.getByRole('link', { name: 'Docs' });
  await expect(docs).toHaveAttribute('href', '/docs');
  await expect(docs).toHaveAttribute('target', '_blank');
  await expect(gallery(page).getByRole('button')).toHaveCount(12);
  await expect(button(page, 'Undo')).toBeHidden();
  await button(page, 'Verdigris').focus();
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('checkbox', { name: 'Favorite Verdigris' })
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(button(page, 'Carrara')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Carrara material editor' })
  ).toBeFocused();
  const opened = page.waitForEvent('popup');
  await docs.click();
  const guide = await opened;
  await expect(
    guide.getByRole('heading', { name: 'Getting started', exact: true })
  ).toBeVisible();
  await guide.close();
  await expect(page.getByRole('radio', { name: 'Carrara' })).toBeChecked();
  const controls = page.getByRole('group', { name: 'View controls' });
  await expect(button(page, 'Focus preview')).toHaveCount(1);

  const actions = [
    'Preview shape, Knot',
    'Zoom out',
    'Reset zoom, 100%',
    'Zoom in',
    'Reset view',
    'Focus preview',
    'Shortcuts',
  ];

  await Promise.all(
    actions.map((name) =>
      expect(controls.getByRole('button', { name, exact: true })).toBeVisible()
    )
  );

  const stage = await page
    .getByRole('region', { name: 'Material preview' })
    .boundingBox();

  const bar = await controls.boundingBox();
  expect(bar!.y).toBeGreaterThan(stage!.y + stage!.height * 0.8);
  await button(page, 'Focus preview').click();
  await expect(button(page, 'Exit focus mode')).toBeVisible();
  await expect(button(page, 'Browse presets')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(button(page, 'Browse presets')).toBeVisible();
});

test('category, tags, search and layout travel between the gallery and the sidebar', async ({
  page,
}) => {
  await button(page, 'Metal').click();
  await button(page, 'Warm').click();
  const items = gallery(page).getByRole('button');
  await expect(items).toHaveCount(2);
  await expect(button(page, 'Brushed')).toBeEnabled();
  await expect(button(page, 'Veined')).toBeDisabled();
  await button(page, 'Brushed').click();
  await expect(items).toHaveCount(1);
  await button(page, 'List view').click();
  await expect(button(page, 'Bronze')).toHaveAccessibleDescription(
    /Metal.*Brushed.*Warm/u
  );
  await search(page).fill('BRONZE #brushed');
  await search(page).press('Enter');
  await expect(roughness(page)).toHaveValue('31');
  const sidebar = page.getByRole('radiogroup', { name: 'Material presets' });
  await expect(sidebar.getByRole('radio', { name: 'Bronze' })).toBeChecked();
  await expect(search(page)).toHaveValue('BRONZE #brushed');
  await expect(button(page, 'List view')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await button(page, 'Clear search').click();
  await button(page, 'Remove Brushed filter').click();
  await expect(sidebar.getByRole('radio')).toHaveCount(2);
  await button(page, 'Browse presets').click();
  await expect(button(page, 'Bronze')).toHaveAttribute('aria-current', 'true');
  await expect(button(page, 'Warm')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Metal')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Brushed')).toHaveAttribute(
    'aria-pressed',
    'false'
  );
  await search(page).fill('not a material');
  await expect(items).toHaveCount(0);
  await button(page, 'Clear filters').click();
  await expect(items).toHaveCount(12);
  await expect(search(page)).toBeFocused();
  await search(page).fill('stone #veined');
  await expect(items).toHaveCount(2);
  await search(page).press('Escape');
  await expect(items).toHaveCount(12);
  await button(page, 'Bronze').press('Space');
  await expect(roughness(page)).toHaveValue('31');
});

test('browsing preserves per-preset edits, comparison, zoom and inspector state', async ({
  page,
}) => {
  await button(page, 'Cobalt').click();
  await roughness(page).fill('84');
  await roughness(page).press('Enter');
  await button(page, 'Lighting').click();
  await button(page, 'Zoom in').click();
  await button(page, 'Compare').click();
  const divider = page.getByRole('slider', { name: 'Comparison divider' });
  await divider.press('Shift+ArrowLeft');
  await expect(divider).toHaveAttribute('aria-valuenow', '40');
  const browse = button(page, 'Browse presets');
  await browse.click();
  await expect(
    page.getByRole('heading', { name: 'Material presets' })
  ).toBeFocused();
  await expect(button(page, 'Compare')).toBeHidden();
  await expect(button(page, 'Cobalt')).toHaveAttribute('aria-current', 'true');
  await expect(button(page, 'Cobalt')).toHaveAccessibleDescription(
    /Ceramic.*Edited/u
  );
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Escape');
  await expect(browse).toBeFocused();
  await expect(roughness(page)).toHaveValue('84');
  await expect(divider).toHaveAttribute('aria-valuenow', '40');
  await expect(button(page, 'Reset zoom, 110%')).toBeVisible();
  await expect(page.getByRole('spinbutton', { name: 'Exposure' })).toBeHidden();
  await browse.click();
  await button(page, 'Back to editor').click();
  await expect(browse).toBeFocused();
  await browse.click();
  await button(page, 'Verdigris').click();
  await expect(roughness(page)).toHaveValue('38');
  await expect(button(page, 'Undo')).toBeDisabled();
  await page.getByRole('radio', { name: 'Cobalt' }).click();
  await expect(roughness(page)).toHaveValue('84');
  await button(page, 'Undo').click();
  await expect(roughness(page)).toHaveValue('17');
});

test('the filtered gallery has no automated accessibility violations', async ({
  page,
}) => {
  await button(page, 'Stone').click();
  await button(page, 'Veined').click();
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations).toEqual([]);
});

test('small screens use a filter sheet and show the same choices on both surfaces', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const trigger = button(page, 'Filter materials');
  await trigger.click();
  const sheet = page.getByRole('dialog', { name: 'Filter materials' });
  await expect(sheet).toBeInViewport({ ratio: 0.99 });
  await button(page, 'Metal').click();
  await button(page, 'Warm').click();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(sheet).toBeHidden();
  await expect(button(page, 'Warm')).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(trigger).toBeVisible();
  await expect(sheet).toBeHidden();
  await trigger.click();
  await button(page, 'Show 2 materials').click();
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
  await button(page, 'Bronze').click();
  await expect(roughness(page)).toHaveValue('31');
  await button(page, 'Materials').click();
  await expect(
    page
      .getByRole('radiogroup', { name: 'Material presets' })
      .getByRole('radio')
  ).toHaveCount(2);
  await trigger.click();
  await expect(button(page, 'Warm')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Reset').click();
  await button(page, 'Show 12 materials').click();
  await button(page, 'Browse presets').click();
  await expect(gallery(page).getByRole('button')).toHaveCount(12);
  await expect(button(page, 'Back to editor')).toBeInViewport({ ratio: 1 });
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
  await button(page, 'Back to editor').click();
  await expect(button(page, 'Browse presets')).toBeFocused();
  await page.setViewportSize({ width: 568, height: 320 });
  await expect(button(page, 'Focus preview')).toBeInViewport({ ratio: 1 });
  await page.getByRole('radio', { name: 'Gold leaf' }).click();
  await expect(
    page.getByRole('heading', { name: 'Gold leaf material editor' })
  ).toBeVisible();
  await expect(button(page, 'Inspector')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, 'Materials').click();
  const current = page.getByRole('radio', { name: 'Gold leaf' });
  await expect(current).toBeInViewport({ ratio: 0.98 });
  await button(page, 'List view').click();
  await expect(current).toBeInViewport({ ratio: 0.98 });
});
