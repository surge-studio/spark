import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const number = (page: Page, name: string) =>
  page.getByRole('spinbutton', { name, exact: true });
const label = (page: Page, name: string) =>
  page
    .getByRole('group', { name, exact: true })
    .locator('[data-slot="slider-label"]');
const color = (page: Page) =>
  page.getByRole('textbox', { name: 'Base color', exact: true });
const picker = (page: Page) => page.getByRole('dialog', { name: 'Base color' });
const hex = (page: Page) =>
  picker(page).getByRole('textbox', { name: 'Hex color' });
const open = (page: Page) => button(page, 'Choose Base color');
const close = (page: Page) => button(page, 'Close color picker');

const center = (rect: { y: number; height: number }) =>
  rect.y + rect.height / 2;

async function bounds(element: Locator) {
  await element.scrollIntoViewIfNeeded();
  const rect = await element.boundingBox();
  if (!rect) {
    throw new Error('Control is missing');
  }
  return rect;
}

async function dragLabel(page: Page, name: string, distance: number) {
  const rect = await bounds(label(page, name));
  const x = rect.x + 12;
  const y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + distance, y, { steps: 6 });
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/editor');
  await page.getByRole('button', { name: 'Open editor', exact: true }).click();
  await page.waitForFunction(
    () => document.querySelector<HTMLCanvasElement>('.model')!.width > 300
  );
  await page.evaluate(() => document.fonts.ready);
});

test('label drag previews, commits once, respects decimal steps and still clicks to type', async ({
  page,
}) => {
  const roughness = number(page, 'Roughness');
  const undo = button(page, 'Undo');
  await dragLabel(page, 'Roughness', 36);
  await expect(roughness).toHaveValue('74');
  await expect(undo).toBeDisabled();
  await page.mouse.up();
  await expect(roughness).not.toBeFocused();
  await undo.click();
  await expect(roughness).toHaveValue('38');
  await expect(undo).toBeDisabled();
  await label(page, 'Scale').click();
  await expect(number(page, 'Scale')).toBeFocused();
  await number(page, 'Scale').fill('1.5');
  await dragLabel(page, 'Scale', 6);
  await expect(number(page, 'Scale')).toHaveValue('1.80');
  await page.mouse.up();
  await undo.click();
  await expect(number(page, 'Scale')).toHaveValue('1.50');
  await undo.click();
  await expect(number(page, 'Scale')).toHaveValue('1.00');
  await expect(undo).toBeDisabled();
});

test('Escape, lost pointer capture and returning to the start discard the label preview', async ({
  page,
}) => {
  const roughness = number(page, 'Roughness');
  const undo = button(page, 'Undo');
  await dragLabel(page, 'Roughness', 125);
  await expect(roughness).toHaveValue('100');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(roughness).toHaveValue('38');
  await expect(undo).toBeDisabled();

  const grip = label(page, 'Roughness');
  await grip.evaluate((node) =>
    node.addEventListener(
      'pointerdown',
      (event) => {
        (node as HTMLElement).dataset.pointer = String(
          (event as PointerEvent).pointerId
        );
      },
      { once: true }
    )
  );
  await dragLabel(page, 'Roughness', -60);
  await expect(roughness).toHaveValue('0');
  await grip.evaluate((node) =>
    node.releasePointerCapture(Number((node as HTMLElement).dataset.pointer))
  );
  const rect = await bounds(grip);
  await page.mouse.move(rect.x + 17, rect.y + 10);
  await page.mouse.up();
  await expect(roughness).toHaveValue('38');
  await expect(undo).toBeDisabled();

  await dragLabel(page, 'Roughness', 12);
  await page.mouse.move(rect.x + 12, rect.y + rect.height / 2);
  await page.mouse.up();
  await expect(roughness).toHaveValue('38');
  await expect(undo).toBeDisabled();
});

test('colour area and hue strip stay in sync with history and ignore interrupted edits', async ({
  page,
}) => {
  const undo = button(page, 'Undo');
  const dialog = picker(page);
  await open(page).click();
  await expect(dialog).toBeVisible();
  const area = await bounds(dialog.locator('[data-slot=color-area]'));
  await page.mouse.move(area.x + 15, area.y + 20);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width * 0.8, area.y + area.height / 3, {
    steps: 7,
  });
  const latest = await hex(page).inputValue();
  expect(latest).not.toEqual('#38968B');
  await expect(color(page)).toHaveValue(latest);
  await expect(undo).toBeDisabled();
  await page.mouse.up();
  await expect(undo).toBeEnabled();
  await close(page).click();
  await expect(open(page)).toBeFocused();
  await undo.click();
  await expect(undo).toBeDisabled();
  await expect(color(page)).toHaveValue('#38968B');
  await button(page, 'Redo').click();
  await open(page).click();
  await expect(hex(page)).toHaveValue(latest);
  const hue = await bounds(dialog.locator('[data-slot=color-hue]'));
  await page.mouse.move(hue.x + 12, hue.y + hue.height / 2);
  await page.mouse.down();
  await page.mouse.move(hue.x + hue.width * 0.81, hue.y + 12, { steps: 7 });
  await expect(hex(page)).not.toHaveValue(latest);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await expect(hex(page)).toHaveValue(latest);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await undo.click();
  await expect(color(page)).toHaveValue('#38968B');
  await expect(undo).toBeDisabled();
});

test('keyboard editing preserves hue through grey and supports exact entry, reset and inline RGB', async ({
  page,
}) => {
  await open(page).press('Enter');
  const dialog = picker(page);
  const saturation = dialog.getByRole('slider', { name: 'Saturation' });
  const brightness = dialog.getByRole('slider', { name: 'Brightness' });
  const hue = dialog.getByRole('slider', { name: 'Hue' });
  await expect(dialog).toBeFocused();
  await expect(saturation).toHaveValue('63');
  await expect(brightness).toHaveValue('59');
  await expect(hue).toHaveValue('173');
  await saturation.press('Home');
  await expect(hex(page)).toHaveValue('#969696');
  await expect(hue).toHaveValue('173');
  await hue.press('Home');
  await expect(hex(page)).toHaveValue('#969696');
  await brightness.press('End');
  await expect(hex(page)).toHaveValue('#FFFFFF');
  await saturation.press('End');
  await expect(hex(page)).toHaveValue('#FF0000');
  await hue.press('End');
  await expect(hue).toHaveValue('360');
  await expect(hex(page)).toHaveValue('#FF0000');
  await hue.press('ArrowLeft');
  await expect(hex(page)).toHaveValue('#FF0004');
  await hex(page).fill('abc');
  await hex(page).press('Escape');
  await expect(hex(page)).toHaveValue('#FF0004');
  await hex(page).fill('invalid');
  await hex(page).press('Enter');
  await expect(hex(page)).toHaveValue('#FF0004');
  await hex(page).fill('#fefefe');
  await hex(page).press('Enter');
  await expect(brightness).toHaveValue('100');
  await brightness.press('End');
  await expect(hex(page)).toHaveValue('#FFFFFF');
  await hex(page).fill('abc');
  await hex(page).press('Enter');
  await expect(color(page)).toHaveValue('#AABBCC');
  await dialog.getByText('RGB channels').click();
  const red = number(page, 'Red');
  await expect(red).toHaveValue('170');
  await red.fill('43');
  await red.press('Escape');
  await expect(dialog).toBeVisible();
  await expect(red).toHaveValue('170');
  await expect(hex(page)).toHaveValue('#AABBCC');
  await dragLabel(page, 'Green', 10);
  await page.mouse.up();
  await expect(hex(page)).toHaveValue('#AAC5CC');
  await close(page).click();
  await button(page, 'Undo').click();
  await expect(color(page)).toHaveValue('#AABBCC');
  await button(page, 'Reset Base color to #38968B').click();
  await expect(color(page)).toHaveValue('#38968B');
});

test('starting a drag accepts a typed colour and Escape returns to that exact colour', async ({
  page,
}) => {
  await open(page).click();
  const dialog = picker(page);
  const area = await bounds(dialog.locator('[data-slot=color-area]'));
  await hex(page).fill('F00');
  await page.mouse.move(area.x + 30, area.y + 30);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width * 0.8, area.y + 40);
  await expect(dialog.getByRole('slider', { name: 'Hue' })).toHaveValue('0');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(hex(page)).toHaveValue('#FF0000');
  await dialog.getByText('RGB channels').click();
  await number(page, 'Blue').fill('128');
  await dragLabel(page, 'Red', -18);
  await expect(hex(page)).toHaveValue('#ED0080');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(hex(page)).toHaveValue('#FF0080');
  await close(page).click();
  const undo = button(page, 'Undo');
  await undo.click();
  await expect(color(page)).toHaveValue('#FF0000');
  await undo.click();
  await expect(color(page)).toHaveValue('#38968B');
  await expect(undo).toBeDisabled();
});

test('the picker follows the hex field and preserves a colour when resizing to a tablet', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 630 });
  await open(page).click();
  const dialog = picker(page);
  await dialog.getByRole('button', { name: '#355CCC' }).click();
  await dialog.getByText('RGB channels').click();
  const field = page.locator('[data-slot=color-input]');
  await expect
    .poll(async () => {
      const box = await dialog.boundingBox();
      const row = await field.boundingBox();
      return Math.abs(box!.x + box!.width - row!.x - row!.width);
    })
    .toBeLessThan(1);
  await expect
    .poll(() => dialog.evaluate((el) => el.scrollHeight - el.clientHeight))
    .toBe(0);
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(dialog).toHaveCSS('position', 'fixed');
  await expect(hex(page)).toHaveValue('#355CCC');
  await dialog.getByText('RGB channels').click();
  await expect(number(page, 'Blue')).toHaveValue('204');
  const model = await page.locator('.model').boundingBox();
  const sheet = await dialog.boundingBox();
  expect(sheet!.y).toBeGreaterThan(model!.y + model!.height);
  await close(page).click();
  await expect(open(page)).toBeFocused();
  await button(page, 'Undo').click();
  await expect(color(page)).toHaveValue('#38968B');
});

test('the open colour dialog exposes named channels without automated accessibility violations', async ({
  page,
}) => {
  await open(page).click();
  await picker(page).getByText('RGB channels').click();
  await expect(picker(page).getByRole('slider')).toHaveCount(6);
  const result = await new AxeBuilder({ page })
    .include('[data-slot=color-picker]')
    .analyze();
  expect(result.violations).toEqual([]);
});

test('switching presets clears a pending drag and restores the previous saved finish', async ({
  page,
}) => {
  const undo = button(page, 'Undo');
  await dragLabel(page, 'Roughness', 10);
  await expect(number(page, 'Roughness')).toHaveValue('48');
  await page.getByRole('radio', { name: 'Cobalt', exact: true }).press('Space');
  await page.mouse.up();
  await expect(number(page, 'Roughness')).toHaveValue('17');
  await page.getByRole('radio', { name: 'Verdigris', exact: true }).click();
  await expect(number(page, 'Roughness')).toHaveValue('38');
  await expect(undo).toBeDisabled();

  await open(page).click();
  const area = await bounds(picker(page).locator('[data-slot=color-area]'));
  await page.mouse.move(area.x + 20, area.y + 20);
  await page.mouse.down();
  await expect(hex(page)).not.toHaveValue('#38968B');
  await page.getByRole('radio', { name: 'Cobalt', exact: true }).press('Space');
  await page.mouse.up();
  await expect(picker(page)).toBeHidden();
  await expect(color(page)).toHaveValue('#1E53C6');
  await page.getByRole('radio', { name: 'Verdigris', exact: true }).click();
  await expect(color(page)).toHaveValue('#38968B');
  await expect(undo).toBeDisabled();
});

async function chooseStyle(
  page: Page,
  name: 'Standard' | 'Filled' | 'Compact'
) {
  const trigger = button(page, 'Slider style');
  await trigger.click();
  await page.getByRole('menuitemradio', { name, exact: true }).click();
  await expect(trigger).toBeFocused();
}

test('inspector resets and chevrons stay aligned as controls change size and state', async ({
  page,
}) => {
  const inspector = page.getByRole('complementary', { name: 'Inspector' });
  const resets = inspector.locator('[data-slot=field-reset]');
  const resetColor = button(page, 'Reset Base color to #38968B');
  const resetRoughness = button(page, 'Reset Roughness to 38%');
  const checkAlignment = async () => {
    await expect(resets).toHaveCount(7);
    const layout = await inspector.evaluate((panel) => {
      const actions = panel.querySelectorAll(
        '[data-slot=inspector-chevron], [aria-label="Reset all properties"], [data-slot=field-reset]'
      );
      const centers = Array.from(actions, (node) => {
        const { x, width } = node.getBoundingClientRect();
        return x + width / 2;
      });
      const fields = panel.querySelectorAll(
        '[data-slot=slider-field], [data-slot=color-field]'
      );
      const offsets = Array.from(fields, (field) => {
        const control = field.matches(
          '[data-layout=filled], [data-layout=compact]'
        )
          ? '[data-slot=slider-control]'
          : '[data-slot=slider-input], [data-slot=color-input]';
        const input = field.querySelector(control)!;
        const reset = field.querySelector('[data-slot=field-reset]')!;
        return Math.abs(
          input.getBoundingClientRect().y - reset.getBoundingClientRect().y
        );
      });
      const inputs = panel.querySelectorAll(
        '[data-slot=slider-input], [data-slot=color-input], [data-slot=field-reset], [data-layout=filled] [data-slot=slider-control], [data-layout=compact] [data-slot=slider-control]'
      );
      return {
        actionCount: actions.length,
        horizontal: Math.max(...centers) - Math.min(...centers),
        vertical: Math.max(...offsets),
        heights: [
          ...new Set(
            Array.from(inputs, (node) => node.getBoundingClientRect().height)
          ),
        ],
        overflow: panel.scrollWidth - panel.clientWidth,
      };
    });
    expect(layout).toEqual({
      actionCount: 11,
      horizontal: 0,
      vertical: 0,
      heights: [36],
      overflow: 0,
    });
  };
  await expect(resetColor).toBeDisabled();
  await expect(resetRoughness).toBeDisabled();
  await checkAlignment();
  await color(page).fill('519A89');
  await color(page).press('Enter');
  await number(page, 'Roughness').fill('68');
  await number(page, 'Roughness').press('Enter');
  await expect(resetColor).toBeEnabled();
  await expect(resetRoughness).toBeEnabled();
  await page.setViewportSize({ width: 1024, height: 768 });
  await chooseStyle(page, 'Standard');
  await checkAlignment();
  await page.setViewportSize({ width: 390, height: 844 });
  await chooseStyle(page, 'Compact');
  await checkAlignment();
  await resetColor.click();
  await expect(color(page)).toHaveValue('#38968B');
  await expect(resetColor).toBeDisabled();
  await expect(resetRoughness).toBeEnabled();
  await resetRoughness.click();
  await expect(resetRoughness).toBeDisabled();
  await button(page, 'Undo').click();
  await expect(resetRoughness).toBeEnabled();
  await page.setViewportSize({ width: 568, height: 320 });
  await checkAlignment();
});

test('filled and compact sliders share the material value, cancellation and single-step history', async ({
  page,
}) => {
  const thumb = page.getByRole('slider', { name: 'Roughness', exact: true });
  const undo = button(page, 'Undo');
  const field = page.getByRole('group', { name: 'Roughness', exact: true });
  const bar = field.locator('[data-slot=slider-track]');
  await expect(
    page.locator('[data-slot=slider-field][data-layout=filled]')
  ).toHaveCount(6);
  await expect(field).toHaveAttribute('data-layout', 'filled');
  const track = await bounds(bar);
  expect(track.height).toBeGreaterThanOrEqual(30);
  const grip = await bounds(field.locator('[data-slot=slider-grip]'));
  const gripX = grip.x + grip.width / 2;
  await page.mouse.move(gripX, center(grip));
  await page.mouse.down();
  await expect(thumb).toHaveValue('38');
  await page.mouse.move(gripX + track.width * 0.2, center(grip), { steps: 4 });
  await expect(thumb).toHaveValue('58');
  await page.mouse.up();
  await undo.click();
  await expect(thumb).toHaveValue('38');
  await expect(undo).toBeDisabled();
  await page.mouse.move(track.x + track.width * 0.16, center(track));
  await page.mouse.down();
  await page.mouse.move(track.x + track.width * 0.78, center(track), {
    steps: 7,
  });
  await expect(thumb).toHaveValue('78');
  await expect(undo).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.mouse.move(track.x + track.width * 0.95, center(track));
  await page.mouse.up();
  await expect(thumb).toHaveValue('38');
  await expect(undo).toBeDisabled();
  await dragLabel(page, 'Roughness', 18);
  await page.mouse.up();
  await expect(number(page, 'Roughness')).toHaveValue('56');
  await chooseStyle(page, 'Compact');
  await expect(field).toHaveAttribute('data-layout', 'compact');
  await expect(field.getByRole('spinbutton')).toHaveCount(0);
  await expect(field.locator('[data-slot=slider-value]')).toHaveText('56%');
  await expect(thumb).toHaveAttribute('aria-valuetext', '56%');
  await expect(thumb).toHaveAttribute('name', 'roughness');
  await undo.click();
  await expect(thumb).toHaveValue('38');
  await expect(undo).toBeDisabled();
  await thumb.press('End');
  await expect(thumb).toHaveValue('100');
  await thumb.press('ArrowLeft');
  await expect(thumb).toHaveValue('99');
  const compactBar = await bounds(bar);
  const reset = button(page, 'Reset Roughness to 38%');
  const resetButton = await bounds(reset);
  expect(resetButton.x).toBeGreaterThan(compactBar.x + compactBar.width);
  await page.mouse.click(
    compactBar.x + compactBar.width * 0.3,
    center(compactBar)
  );
  await expect(thumb).toHaveValue('30');
  await reset.click();
  await expect(reset).toBeDisabled();
  expect((await bounds(bar)).width).toBe(compactBar.width);
  await expect(thumb).toHaveValue('38');
  await page.getByRole('radio', { name: 'Cobalt', exact: true }).click();
  await expect(field).toHaveAttribute('data-layout', 'compact');
  await expect(thumb).toHaveValue('17');
  await chooseStyle(page, 'Standard');
  await expect(number(page, 'Roughness')).toHaveValue('17');
  await expect(undo).toBeDisabled();
});

async function touchInput(page: Page) {
  const session = await page.context().newCDPSession(page);
  return (
    type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
    x?: number,
    y?: number
  ) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: x === undefined || y === undefined ? [] : [{ x, y }],
    });
}

test.describe('touch input', () => {
  test.use({
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    viewport: { width: 390, height: 844 },
  });

  test('a tap focuses the input, a horizontal drag edits and a vertical swipe scrolls', async ({
    page,
  }) => {
    const touch = await touchInput(page);
    const grip = label(page, 'Roughness');
    const input = number(page, 'Roughness');
    const undo = button(page, 'Undo');
    await grip.tap();
    await expect(input).toBeFocused();
    await input.blur();
    const rect = await bounds(grip);
    const x = rect.x + 12;
    const y = rect.y + rect.height / 2;
    await touch('touchStart', x, y);
    await touch('touchMove', x + 32, y);
    await expect(input).toHaveValue('70');
    await touch('touchCancel');
    await expect(input).toHaveValue('38');
    await expect(undo).toBeDisabled();
    await touch('touchStart', x, y);
    await touch('touchMove', x + 22, y);
    await touch('touchMove', x + 24, y);
    await expect(input).toHaveValue('62');
    await expect(undo).toBeDisabled();
    await touch('touchEnd');
    await expect(input).not.toBeFocused();
    await expect(undo).toBeEnabled();
    await expect(undo).toHaveCSS('opacity', '1');
    await undo.tap();
    await expect(input).toHaveValue('38');
    const inspector = page.getByRole('complementary', { name: 'Inspector' });
    const before = await inspector.evaluate((node) => node.scrollTop);
    await expect(grip).toHaveCSS('touch-action', 'pan-y');
    // Give Chromium several frames to start scrolling before touchEnd.
    async function moveFinger(dx: number, dy: number) {
      await touch('touchMove', x + dx, y - dy);
      await page.evaluate(() => new Promise(requestAnimationFrame));
    }
    await touch('touchStart', x, y);
    await moveFinger(2, 16);
    await moveFinger(4, 38);
    await moveFinger(6, 68);
    await moveFinger(7, 95);
    await touch('touchEnd');
    await expect
      .poll(() => inspector.evaluate((node) => node.scrollTop))
      .toBeGreaterThan(before);
    await expect(input).toHaveValue('38');
    await expect(undo).toBeDisabled();
  });

  for (const slot of ['color-area', 'color-hue']) {
    test(`${slot} cancels cleanly and commits once on release`, async ({
      page,
    }) => {
      const touch = await touchInput(page);
      const undo = button(page, 'Undo');
      await open(page).tap();
      const control = picker(page).locator(`[data-slot="${slot}"]`);
      const { x, y, width, height } = await bounds(control);
      const begin = async () => {
        await touch('touchStart', x + width * 0.2, y + height / 2);
        await touch('touchMove', x + width * 0.4, y + height / 2);
        await touch('touchMove', x + width * 0.7, y + height / 3);
        // Wait for the final pointer move before recording the live colour.
        const area = slot === 'color-area';
        await expect(
          picker(page).getByRole('slider', {
            name: area ? 'Saturation' : 'Hue',
          })
        ).toHaveValue(area ? '70' : '252');
        await expect(hex(page)).not.toHaveValue('#38968B');
      };
      await begin();
      await touch('touchCancel');
      await expect(hex(page)).toHaveValue('#38968B');
      await close(page).tap();
      await expect(undo).toBeDisabled();
      await open(page).tap();
      await expect(control).toBeVisible();
      await begin();
      const latest = await hex(page).inputValue();
      await touch('touchEnd');
      await close(page).tap();
      await expect(color(page)).toHaveValue(latest);
      await expect(undo).toBeEnabled();
      await expect(undo).toHaveCSS('opacity', '1');
      await undo.tap();
      await expect(color(page)).toHaveValue('#38968B');
      await expect(undo).toBeDisabled();
    });
  }

  test('compact slider accepts touch across the bar and rolls back on scroll or cancellation', async ({
    page,
  }) => {
    const touch = await touchInput(page);
    await chooseStyle(page, 'Compact');
    const group = page.getByRole('group', { name: 'Roughness', exact: true });
    const thumb = group.getByRole('slider');
    const undo = button(page, 'Undo');
    const bar = await bounds(group.locator('[data-slot=slider-track]'));
    const x = (fraction: number) => bar.x + bar.width * fraction;
    const y = center(bar);
    await touch('touchStart', x(0.1), y);
    await touch('touchMove', x(0.6), y);
    await expect(thumb).toHaveValue('60');
    await touch('touchCancel');
    await expect(thumb).toHaveValue('38');
    await expect(undo).toBeDisabled();
    await touch('touchStart', x(0.08), y);
    await touch('touchMove', x(0.81), y);
    await expect(undo).toBeDisabled();
    await touch('touchEnd');
    await expect(thumb).toHaveValue('81');
    await expect(undo).toBeEnabled();
    await expect(undo).toHaveCSS('opacity', '1');
    await undo.tap();
    await expect(thumb).toHaveValue('38');
    await expect(undo).toBeDisabled();
    const inspector = page.getByRole('complementary', { name: 'Inspector' });
    const previous = await inspector.evaluate((n) => n.scrollTop);
    await touch('touchStart', x(0.8), y);
    await touch('touchMove', x(0.8), y - 32);
    await touch('touchMove', x(0.8), y - 92);
    await touch('touchEnd');
    await expect
      .poll(() => inspector.evaluate((n) => n.scrollTop))
      .toBeGreaterThan(previous);
    await expect(thumb).toHaveValue('38');
    await expect(undo).toBeDisabled();
  });

  test('the sheet keeps the preview visible when RGB opens and fits a narrow phone', async ({
    page,
  }) => {
    const panel = picker(page);
    await open(page).tap();
    await panel.getByText('RGB channels').tap();
    await expect(number(page, 'Blue')).toHaveValue('139');
    async function checkFit() {
      const preview = await page.locator('.model').boundingBox();
      const rect = await panel.boundingBox();
      expect(rect!.y).toBeGreaterThan(preview!.y + preview!.height * 0.88);
      expect(
        await panel.evaluate((el) => el.scrollWidth - el.clientWidth)
      ).toBe(0);
      expect(
        await panel.evaluate((el) => el.scrollHeight - el.clientHeight)
      ).toBe(0);
      const green = await bounds(number(page, 'Green'));
      const grip = await bounds(label(page, 'Green'));
      const track = await bounds(panel.getByRole('slider', { name: 'Green' }));
      expect(Math.abs(center(grip) - center(green))).toBeLessThan(1);
      expect(Math.abs(center(track) - center(green))).toBeLessThan(1);
    }
    await checkFit();
    await page.setViewportSize({ width: 320, height: 568 });
    await expect(panel.locator('[data-slot=color-area]')).toBeHidden();
    await checkFit();
    await page.setViewportSize({ width: 568, height: 320 });
    await expect
      .poll(async () => {
        const preview = await page.locator('.model').boundingBox();
        const sheet = await panel.boundingBox();
        return sheet!.x - (preview!.x + preview!.width);
      })
      .toBeGreaterThan(0);
    await expect(panel.getByRole('heading')).toHaveCSS('height', '20px');
    expect(
      await panel.evaluate((node) => node.scrollHeight - node.clientHeight)
    ).toBe(0);
    await panel.getByText('RGB channels').tap();
    await expect(panel.locator('[data-slot=color-area]')).toBeVisible();
    await close(page).tap();
    await expect(open(page)).toBeFocused();
  });
});
