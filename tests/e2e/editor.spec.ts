import { readFile } from 'node:fs/promises';

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const field = (page: Page, name: string) =>
  page.getByRole('spinbutton', { name, exact: true });
const slider = (page: Page, name: string) =>
  page.getByRole('slider', { name, exact: true });
const radio = (page: Page, name: string) =>
  page.getByRole('radio', { name, exact: true });
const preview = (page: Page) =>
  page.locator('[data-slot=preview-after] canvas');

async function pixels(canvas: Locator) {
  return canvas.evaluate((element: HTMLCanvasElement) => {
    const { width, height } = element;
    const ctx = element.getContext('2d')!;
    const image = ctx.getImageData(0, 0, width, height).data;
    let sum = 0;
    for (let i = 0; i < image.length; i += 97) {
      sum = (sum * 33 + image[i]) >>> 0;
    }
    return sum;
  });
}

async function ready(page: Page) {
  await page.goto('/editor');
  await page.getByRole('button', { name: 'Open editor', exact: true }).click();
  await expect.poll(() => pixels(preview(page))).toBeGreaterThan(0);
}

async function bounds(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) {
    throw new Error('Expected a visible control');
  }
  return box;
}

async function enter(input: Locator, text: string) {
  await input.fill(text);
  await input.press('Enter');
}

test('material changes live during a drag and a single undo restores the rendered preset', async ({
  page,
}) => {
  await ready(page);
  const image = preview(page);
  const roughness = field(page, 'Roughness');
  const undo = button(page, 'Undo');
  const previous = await pixels(image);
  await radio(page, 'Cobalt').click();
  await expect(roughness).toHaveValue('17');
  await expect(image).toHaveAccessibleName('Cobalt knot preview');
  await expect.poll(() => pixels(image)).not.toBe(previous);
  const first = await pixels(image);
  const track = page
    .getByRole('group', { name: 'Roughness', exact: true })
    .locator('[data-slot=slider-track]');
  const { x, y, width, height } = await bounds(track);
  const line = y + height / 2;
  await page.mouse.move(x + width * 0.17, line);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.53, line, { steps: 9 });
  await expect(roughness).toHaveValue('53');
  await expect.poll(() => pixels(image)).not.toBe(first);
  const halfway = await pixels(image);
  await page.mouse.move(x + width * 0.84, line, { steps: 8 });
  await expect(roughness).toHaveValue('84');
  await expect.poll(() => pixels(image)).not.toBe(halfway);
  await expect(undo).toBeDisabled();
  await page.mouse.up();
  await expect(undo).toBeEnabled();
  await button(page, 'Compare').click();
  const initial = page.getByRole('img', { name: 'Original preset' });
  await expect.poll(() => pixels(initial)).toBe(first);
  const divider = slider(page, 'Comparison divider');
  await expect(divider).toBeVisible();
  const split = await bounds(divider);
  const stage = await bounds(
    page.getByRole('region', { name: 'Material preview' })
  );
  await page.mouse.move(split.x + split.width / 2, split.y + split.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    stage.x + stage.width * 0.35,
    split.y + split.height / 2,
    { steps: 6 }
  );
  await page.mouse.up();
  await expect(divider).toHaveAttribute('aria-valuenow', '35');
  await divider.press('Shift+ArrowRight');
  await expect(divider).toHaveAttribute('aria-valuenow', '45');
  const moved = await bounds(divider);
  expect(
    Math.abs(moved.x + moved.width / 2 - stage.x - stage.width * 0.45)
  ).toBeLessThan(1);
  await expect.poll(() => pixels(initial)).toBe(first);
  await divider.press('Escape');
  await expect(divider).toHaveCount(0);
  await undo.click();
  await expect(roughness).toHaveValue('17');
  await expect(undo).toBeDisabled();
  await expect.poll(() => pixels(image)).toBe(first);
  await page.keyboard.press('Control+Shift+z');
  await expect(roughness).toHaveValue('84');
  await page.keyboard.press('Control+z');
  await expect(roughness).toHaveValue('17');
});

test('typed decimals, limits, cancellation, keyboard increments and reset stay in sync', async ({
  page,
}) => {
  await ready(page);
  const exposure = field(page, 'Exposure');
  const thumb = slider(page, 'Exposure');
  await enter(exposure, '-1.36');
  await expect(exposure).toHaveValue('-1.4');
  await expect(thumb).toHaveAttribute('aria-valuetext', '-1.4 EV');
  await exposure.fill('1,08');
  await exposure.press('Tab');
  await expect(exposure).toHaveValue('1.1');
  await exposure.fill('1.9');
  await exposure.press('Escape');
  await expect(exposure).toHaveValue('1.1');
  await enter(exposure, '--2');
  await expect(exposure).toHaveValue('1.1');
  await enter(exposure, '40');
  await expect(exposure).toHaveValue('2.0');
  await thumb.press('Home');
  await expect(exposure).toHaveValue('-2.0');
  await exposure.press('PageUp');
  await exposure.press('ArrowDown');
  await expect(thumb).toHaveAttribute('aria-valuenow', '-1.1');
  await button(page, 'Reset Exposure to 0 EV').click();
  await expect(exposure).toHaveValue('0.0');
  await button(page, 'Undo').click();
  await expect(exposure).toHaveValue('-1.1');
  await enter(field(page, 'Scale'), '0.22');
  await expect(slider(page, 'Scale')).toHaveAttribute(
    'aria-valuetext',
    '0.25×'
  );
  await button(page, 'Reset all properties').click();
  await expect(field(page, 'Scale')).toHaveValue('1.00');
  await expect(exposure).toHaveValue('0.0');
  await button(page, 'Undo').click();
  await expect(field(page, 'Scale')).toHaveValue('0.25');
  await expect(exposure).toHaveValue('-1.1');
  await thumb.press('ArrowUp');
  await expect(button(page, 'Redo')).toBeDisabled();
});

test('the color popover, preset library and search preserve independent edit histories', async ({
  page,
}) => {
  await ready(page);
  const color = page.getByRole('textbox', { name: 'Base color', exact: true });
  await enter(color, 'abc');
  await expect(color).toHaveValue('#AABBCC');
  await button(page, 'Choose Base color').click();
  await button(page, '#355CCC').click();
  await expect(color).toHaveValue('#355CCC');
  await page.getByText('RGB channels', { exact: true }).click();
  await enter(field(page, 'Red'), '255');
  await expect(color).toHaveValue('#FF5CCC');
  await page.keyboard.press('Escape');
  await button(page, 'Undo').click();
  await expect(color).toHaveValue('#355CCC');
  await button(page, 'List view').click();
  await expect(button(page, 'List view')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await button(page, 'Filter materials').click();
  await button(page, 'Stone').click();
  await button(page, 'Show 3 materials').click();
  const group = page.getByRole('radiogroup', { name: 'Material presets' });
  await expect(group.getByRole('radio')).toHaveCount(3);
  const query = page.getByRole('searchbox', { name: 'Search materials' });
  await query.fill('carr');
  await expect(group.getByRole('radio')).toHaveCount(1);
  await radio(page, 'Carrara').click();
  await expect(button(page, 'Undo')).toBeDisabled();
  await query.fill('nonesuch');
  await button(page, 'Clear filters').click();
  await button(page, 'Grid view').click();
  await expect(button(page, 'Grid view')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await radio(page, 'Verdigris').click();
  await expect(color).toHaveValue('#355CCC');
  await button(page, 'Undo').click();
  await expect(color).toHaveValue('#AABBCC');
  await button(page, 'Reset Base color to #38968B').click();
  await expect(color).toHaveValue('#38968B');
});

test('shape, orbit, zoom, focus and both local exports work', async ({
  page,
}) => {
  await ready(page);
  await button(page, 'Preview shape, Knot').click();
  await page.getByRole('menuitemradio', { name: 'Sphere' }).click();
  await expect(page.getByRole('menu')).toBeHidden();
  const orbit = page.getByRole('group', {
    name: 'Rotate preview with arrow keys or drag',
  });
  const first = await pixels(preview(page));
  await orbit.press('ArrowLeft');
  await expect.poll(() => pixels(preview(page))).not.toBe(first);
  await button(page, 'Zoom in').click();
  await expect(button(page, 'Reset zoom, 110%')).toBeVisible();
  await button(page, 'Focus preview').click();
  await expect(
    page.getByRole('complementary', { name: 'Inspector' })
  ).toBeHidden();
  await page.keyboard.press('Escape');
  await button(page, 'Reset view').click();
  await expect(button(page, 'Reset zoom, 100%')).toBeVisible();
  await expect.poll(() => pixels(preview(page))).toBe(first);
  await enter(field(page, 'Roughness'), '62');
  async function exportFile(name: string) {
    await button(page, 'Export').click();
    const pending = page.waitForEvent('download');
    await page.getByRole('menuitem', { name }).click();
    const file = await pending;
    return readFile(await file.path());
  }
  const json = await exportFile('Settings JSON');
  expect(JSON.parse(json.toString())).toMatchObject({
    preset: 'patina',
    finish: { roughness: 62 },
    view: { shape: 'Sphere', zoom: 100 },
  });
  const png = await exportFile('Preview PNG');
  expect(png.toString('ascii', 1, 4)).toBe('PNG');
  expect(png.readUInt32BE(16)).toBe(1536);
  expect(png.readUInt32BE(20)).toBe(1536);
});

test('vertical orbit follows the pointer and arrow keys without changing horizontal rotation', async ({
  page,
}) => {
  await ready(page);
  const orbit = page.getByRole('group', {
    name: 'Rotate preview with arrow keys or drag',
  });
  const { x, y, width, height } = await bounds(orbit);
  const view = async () => {
    await button(page, 'Export').click();
    const pending = page.waitForEvent('download');
    await page.getByRole('menuitem', { name: 'Settings JSON' }).click();
    const json = await readFile(await (await pending).path(), 'utf8');
    return JSON.parse(json).view as { pitch: number; yaw: number };
  };
  const start = await view();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2, y + height / 2 + 50, { steps: 5 });
  await page.mouse.up();
  const down = await view();
  expect(down.pitch).toBeGreaterThan(start.pitch);
  expect(down.yaw).toBe(start.yaw);
  await orbit.press('Shift+ArrowUp');
  expect((await view()).pitch).toBeCloseTo(start.pitch);
  await orbit.press('ArrowUp');
  expect((await view()).pitch).toBeLessThan(start.pitch);
  await orbit.press('ArrowDown');
  expect((await view()).pitch).toBeCloseTo(start.pitch);
});

test('the project menu and editor remain accessible at narrow widths', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page);
  const trigger = button(page, 'Surge projects');
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Surge projects' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[aria-current="location"]')).toContainText(
    'Spark'
  );
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await button(page, 'Materials').click();
  await expect(button(page, 'Materials')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await radio(page, 'Bronze').click();
  await expect(field(page, 'Roughness')).toHaveValue('31');
  await enter(field(page, 'Metallic'), '20');
  await button(page, 'Compare').click();
  // Base UI clips the native range input inside the visible thumb.
  const handle = page.locator('[data-slot=comparison-divider]');
  await expect(handle).toBeInViewport({ ratio: 0.95 });
  await expect(
    handle.getByRole('slider', { name: 'Comparison divider' })
  ).toHaveAttribute('aria-valuenow', '50');
  await button(page, 'Undo').click();
  await expect(field(page, 'Metallic')).toHaveValue('96');
  await button(page, 'Lighting').click();
  await expect(field(page, 'Exposure')).toBeHidden();
  await button(page, 'Lighting').click();
  await expect(field(page, 'Exposure')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390
  );
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(preview(page)).toBeInViewport();
  await expect(field(page, 'Metallic')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    844
  );
});

test('closing a menu or dialog preserves Compare and the underlying edit history', async ({
  page,
}) => {
  await ready(page);
  await enter(field(page, 'Roughness'), '61');
  const compare = button(page, 'Compare');
  await compare.click();
  async function dismissOverlay(name: string) {
    const trigger = button(page, name);
    await trigger.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Control+z');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(compare).toHaveAttribute('aria-pressed', 'true');
    await expect(field(page, 'Roughness')).toHaveValue('61');
  }
  await dismissOverlay('Surge projects');
  await dismissOverlay('Shortcuts');
  await page.keyboard.press('Escape');
  await expect(compare).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Control+z');
  await expect(field(page, 'Roughness')).toHaveValue('38');
});

test('the editor has no automated accessibility violations', async ({
  page,
}) => {
  await ready(page);
  await button(page, 'Compare').click();
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations).toEqual([]);
});

test('dialogs use the editor theme when the host is light and restore focus on dismissal', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('spark-theme', 'light'));
  await ready(page);
  await expect(page.locator('html')).toHaveClass(/light/u);
  const trigger = button(page, 'Shortcuts');
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(dialog).toBeVisible();
  const foreground = await page
    .locator('.studio-theme > header')
    .evaluate((el) => getComputedStyle(el).color);
  await expect(dialog.getByRole('heading')).toHaveCSS('color', foreground);
  const scan = await new AxeBuilder({ page })
    .include('[role=dialog]')
    .analyze();
  expect(scan.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await button(page, 'Choose Base color').click();
  await expect(page.getByRole('dialog', { name: 'Base color' })).toHaveCSS(
    'color',
    foreground
  );
});

test('a touch gesture commits once and cancellation restores the starting value', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    await ready(page);
    const protocol = await context.newCDPSession(page);
    const roughness = field(page, 'Roughness');
    const control = slider(page, 'Roughness');
    const box = await bounds(control);
    const track = await bounds(
      page
        .getByRole('group', { name: 'Roughness', exact: true })
        .locator('[data-slot=slider-track]')
    );
    const y = box.y + box.height / 2;
    const touch = (
      type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
      x?: number
    ) =>
      protocol.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: x === undefined ? [] : [{ x, y }],
      });
    await touch('touchStart', box.x + box.width / 2);
    await touch('touchMove', track.x + track.width * 0.8);
    await expect(roughness).toHaveValue('80');
    await touch('touchCancel');
    await expect(roughness).toHaveValue('38');
    await expect(button(page, 'Undo')).toBeDisabled();
    await touch('touchStart', box.x + box.width / 2);
    await touch('touchMove', track.x + track.width * 0.6);
    await touch('touchMove', track.x + track.width * 0.9);
    await expect(roughness).toHaveValue('90');
    await touch('touchEnd');
    const undo = button(page, 'Undo');
    await expect(undo).toBeEnabled();
    await expect(undo).toHaveCSS('opacity', '1');
    await undo.tap();
    await expect(roughness).toHaveValue('38');
    await expect(button(page, 'Undo')).toBeDisabled();
  } finally {
    await context.close();
  }
});
