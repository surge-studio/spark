import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type Locator } from '@playwright/test';

const desktop = { width: 1440, height: 900 };
const phone = { width: 320, height: 568 };

const button = (page: Page | Locator, name: string) =>
  page.getByRole('button', { name, exact: true });

const field = (page: Page, name: string) =>
  page.getByRole('spinbutton', { name, exact: true });

const preview = (page: Page) =>
  page.getByRole('region', { name: 'Material preview' });

const slot = (page: Page | Locator, name: string) =>
  page.locator(`[data-slot="${name}"]`);

test.use({ viewport: desktop });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

async function edit(page: Page) {
  await page.goto('/editor');
  await button(page, 'Open editor').click();
  await expect(preview(page)).toBeVisible();
}

async function dragDivider(page: Page, handle: Locator, dx: number) {
  const box = await handle.boundingBox();
  const x = box!.x + box!.width / 2;
  const y = box!.y + box!.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps: 4 });
}

test('the material editor preserves the canvas, saves completed resizes and restores panels after drawer mode', async ({
  page,
}) => {
  await edit(page);
  const left = page.getByRole('separator', { name: 'Resize Materials' });
  const right = page.getByRole('separator', { name: 'Resize Inspector' });
  const model = preview(page).locator('canvas.model').first();
  const original = await model.elementHandle();
  await expect(left).toHaveAttribute('aria-valuenow', '264');
  await dragDivider(page, left, 54);
  await expect(left).toHaveAttribute('aria-valuenow', '318');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(left).toHaveAttribute('aria-valuenow', '264');
  await dragDivider(page, left, 56);
  await page.mouse.up();
  await expect(left).toHaveAttribute('aria-valuenow', '320');
  await dragDivider(page, right, -24);
  await page.mouse.up();
  await expect(right).toHaveAttribute('aria-valuenow', '352');
  await right.press('Shift+ArrowRight');
  await expect(right).toHaveAttribute('aria-valuenow', '312');
  await button(page, 'Hide Materials').click();
  await expect(left).toBeHidden();
  await page.setViewportSize(phone);
  await button(page, 'Materials').click();
  await expect(slot(page, 'preset-browser')).toBeVisible();
  await button(page, 'Materials').click();
  await expect(slot(page, 'editor-inspector')).toBeHidden();
  await expect(slot(page, 'editor-sidebar')).toBeHidden();
  await page.setViewportSize(desktop);
  await expect(button(page, 'Show Materials')).toBeVisible();
  expect(await original!.evaluate((element) => element.isConnected)).toBe(true);
  await page.reload();
  await button(page, 'Open editor').click();
  await button(page, 'Show Materials').click();
  await expect(left).toHaveAttribute('aria-valuenow', '320');
  await expect(right).toHaveAttribute('aria-valuenow', '312');
  await left.press('Home');
  await expect(left).toHaveAttribute('aria-valuenow', '224');
  await left.press('End');
  await expect(left).toHaveAttribute('aria-valuenow', '496');
  await left.dblclick();
  await expect(left).toHaveAttribute('aria-valuenow', '264');
});

test('corrupt and blocked storage allow local layout changes without breaking the editor', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('spark.materials.layout', '{"sidebarWidth":"1000"}');
    localStorage.setItem('spark.materials.favorites', '[');
    Object.defineProperty(Storage.prototype, 'setItem', {
      value: () => {
        throw new DOMException('Disabled', 'SecurityError');
      },
    });
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await edit(page);
  const handle = page.getByRole('separator', { name: 'Resize Materials' });
  await expect(handle).toHaveAttribute('aria-valuenow', '264');
  await handle.press('ArrowRight');
  await expect(handle).toHaveAttribute('aria-valuenow', '272');
  await button(page, 'Hide Inspector').click();
  await button(page, 'Show Inspector').click();
  await button(page, 'Surface').click();
  await expect(field(page, 'Roughness')).toBeHidden();
  expect(errors).toEqual([]);
});

test('gallery favourites, thumbnail sizing and filters survive the switch to the inspector', async ({
  page,
}) => {
  await page.goto('/editor');

  const star = page.getByRole('checkbox', {
    name: 'Favorite Bronze',
    exact: true,
  });

  await star.check();
  await expect(star).toBeChecked();
  await expect(button(page, 'Open editor')).toBeVisible();
  const browser = slot(page, 'preset-browser');
  const thumb = slot(browser, 'preset-thumbnail').first();
  const initial = (await thumb.boundingBox())!.width;
  await button(page, 'Thumbnail size').click();
  await button(page, 'Small').click();
  await page.keyboard.press('Escape');
  await expect(browser).toHaveAttribute('data-thumbnail-size', 'small');
  expect((await thumb.boundingBox())!.width).toBeLessThan(initial);
  await button(page, 'Favorites').click();
  await expect(slot(browser, 'preset-option')).toHaveCount(1);
  await page.getByRole('searchbox', { name: 'Search materials' }).fill('#warm');
  await button(page, 'Bronze').click();
  await expect(browser).toHaveAttribute('data-variant', 'sidebar');
  await expect(star).toBeChecked();
  await expect(slot(browser, 'preset-option')).toHaveCount(1);
  await expect(browser).toHaveAttribute('data-thumbnail-size', 'small');
  await expect(page.getByRole('searchbox')).toHaveValue('#warm');
  await button(page, 'List view').click();
  await button(page, 'Browse presets').click();
  await expect(button(page, 'List view')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await page.reload();
  await expect(star).toBeChecked();
  await button(page, 'Favorites').click();
  await star.press('Space');
  await expect(page.getByText('No favorites yet')).toBeVisible();
  await button(page, 'Clear filters').click();
  await expect(slot(browser, 'preset-option')).toHaveCount(12);
  await expect(page.getByRole('searchbox')).toBeFocused();
});

test('section reset is one undoable edit and collapse persists across sessions', async ({
  page,
}) => {
  await edit(page);
  const reset = button(page, 'Reset Surface section');
  const header = button(page, 'Surface');
  await expect(reset).toBeDisabled();
  await field(page, 'Roughness').fill('45');
  await field(page, 'Roughness').press('Enter');
  await field(page, 'Metallic').fill('45');
  await field(page, 'Metallic').press('Enter');
  await expect(header).toHaveAccessibleDescription('Modified');
  await expect(reset).toBeEnabled();
  await reset.click();
  await expect(field(page, 'Roughness')).toHaveValue('38');
  await expect(field(page, 'Metallic')).toHaveValue('78');
  await button(page, 'Undo').click();
  await expect(field(page, 'Roughness')).toHaveValue('45');
  await expect(field(page, 'Metallic')).toHaveValue('45');
  await header.click();
  await expect(field(page, 'Roughness')).toBeHidden();
  await page.reload();
  await button(page, 'Open editor').click();
  await expect(header).toHaveAttribute('aria-expanded', 'false');
  await expect(field(page, 'Roughness')).toBeHidden();
  await header.click();
  await expect(field(page, 'Roughness')).toBeVisible();
});

test('a signed slider snaps pointer gestures, allows fine edits and aligns endpoints with the fill', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/components/slider-field');
  const group = page.getByRole('group', { name: 'Balance', exact: true });
  const track = slot(group, 'slider-track');
  const range = slot(group, 'slider-range');
  const control = field(page, 'Balance');
  const slider = group.getByRole('slider');
  const lock = button(page, 'Lock Balance');
  const mirror = button(page, 'Mirror balance');
  await track.scrollIntoViewIfNeeded();
  const box = (await track.boundingBox())!;
  const first = (await range.boundingBox())!;
  expect(Math.abs(first.x + first.width - box.x - box.width / 2)).toBeLessThan(
    1
  );
  await expect(slider).toHaveAttribute('aria-valuetext', '35% left');
  await mirror.click();
  await expect(control).toHaveValue('0.35');
  const second = (await range.boundingBox())!;
  expect(Math.abs(second.x - box.x - box.width / 2)).toBeLessThan(1);
  await page.mouse.click(box.x + box.width * 0.735, box.y + box.height / 2);
  await expect(control).toHaveValue('0.50');
  await slider.press('ArrowLeft');
  await expect(control).toHaveValue('0.49');
  await control.fill('0.03');
  await control.press('Enter');
  await expect(slider).toHaveValue('0.03');
  // Move off the thumb before pressing the track near the centre.
  await slider.press('Home');
  await page.mouse.click(box.x + box.width * 0.516, box.y + box.height / 2);
  await expect(control).toHaveValue('0.00');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Center');
  await lock.click();
  await expect(lock).toHaveAttribute('aria-pressed', 'true');
  await expect(control).toBeDisabled();
  await expect(slider).toBeDisabled();
  await expect(mirror).toBeDisabled();
  await lock.click();
  await expect(control).toBeEnabled();
  const label = slot(group, 'slider-label');
  const bounds = (await label.boundingBox())!;
  await page.mouse.move(bounds.x + 5, bounds.y + 10);
  await page.mouse.down();
  await page.mouse.move(bounds.x + 52, bounds.y + 10);
  await expect(control).toHaveValue('0.50');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(control).toHaveValue('0.00');
});

test.describe('touching a slider field', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });

  test('tapping the standard track changes and commits the value', async ({
    page,
  }) => {
    await page.goto('/components/slider-field');
    const group = page.getByRole('group', { name: 'Rotation', exact: true });
    const track = slot(group, 'slider-track');
    await track.scrollIntoViewIfNeeded();
    const box = (await track.boundingBox())!;
    const x = box.x + box.width / 4;
    const y = box.y + box.height / 2;
    await page.touchscreen.tap(x, y);
    const value = await group.getByRole('slider').inputValue();
    expect(Number(value)).toBeLessThan(-85);
    expect(Number(value)).toBeGreaterThan(-95);
    await expect(page.getByText(`Committed ${value}°`)).toBeVisible();

    const hit = await page.evaluate(
      (point) =>
        document.elementFromPoint(point.x, point.y)?.getAttribute('data-slot'),
      { x, y }
    );

    expect(hit).toBe('slider-control');
  });

  test('the track stays under the finger as the fill crosses zero', async ({
    page,
  }) => {
    await page.goto('/components/slider-field');
    const group = page.getByRole('group', { name: 'Balance', exact: true });
    const track = slot(group, 'slider-track');
    await track.scrollIntoViewIfNeeded();
    const box = (await track.boundingBox())!;

    const tap = async (fraction: number, value: string) => {
      const x = box.x + box.width * fraction;
      const y = box.y + box.height / 2;

      const target = () =>
        page.evaluate(
          (point) =>
            document
              .elementFromPoint(point.x, point.y)
              ?.getAttribute('data-slot'),
          { x, y }
        );

      const before = await target();
      await page.touchscreen.tap(x, y);
      await expect(field(page, 'Balance')).toHaveValue(value);
      // A changing hit target can make WebKit cancel the tap.
      expect(await target()).toBe(before);
    };

    await tap(0.74, '0.50');
    await tap(0.26, '-0.50');
    await tap(0.51, '0.00');
  });
});

test('compact swatches and section switches stay operable at phone widths', async ({
  page,
}) => {
  await page.setViewportSize(phone);
  await page.goto('/components/inspector-section');
  const card = slot(page, 'inspector-section').first();
  const swatch = button(card, 'Choose Base color');
  const toggle = card.getByRole('switch', { name: 'Enable Surface' });
  await expect(swatch).toBeInViewport();
  expect(await card.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  await expect(swatch).toHaveAccessibleDescription('#38968B');
  await swatch.click();
  const hex = page.getByRole('textbox', { name: 'Hex color' });
  await hex.fill('AAA');
  await hex.press('Enter');
  await button(page, 'Close color picker').click();
  await expect(swatch).toHaveAccessibleDescription('#AAAAAA');
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await expect(slot(card, 'inspector-content')).toHaveAttribute('inert', '');
  await expect(button(card, 'Surface')).toHaveAttribute(
    'aria-expanded',
    'true'
  );
  await toggle.click();
  await button(card, 'Reset Surface section').click();
  await expect(swatch).toHaveAccessibleDescription('#38968B');
  await expect(button(card, 'Reset Surface section')).toBeDisabled();
});

test('a sampled colour is committed once and appears in the shared palette of the next field', async ({
  page,
}) => {
  await page.addInitScript(() => {
    let count = 0;
    Object.defineProperty(globalThis, 'EyeDropper', {
      value: class {
        async open() {
          count += 1;

          if (count === 1) {
            throw new DOMException('Cancelled', 'AbortError');
          }

          if (count === 2) {
            throw new DOMException('Unavailable', 'NotAllowedError');
          }

          return { sRGBHex: '#cc7799' };
        }
      },
    });
  });
  await page.goto('/components/color-field');
  const demo = page.locator('[data-preview=example]');
  const first = demo.getByRole('textbox', { name: 'Base color' });
  await button(demo, 'Choose Base color').click();
  const eyedropper = button(page, 'Sample screen color');
  await eyedropper.click();
  await expect(first).toHaveValue('#38968B');
  await expect(page.getByText('Sampling unavailable')).toBeHidden();
  await eyedropper.click();
  await expect(page.getByText('Sampling unavailable')).toBeVisible();
  await eyedropper.click();
  await expect(first).toHaveValue('#CC7799');
  await expect(page.getByText('Sampling unavailable')).toBeHidden();
  await button(page, 'Close color picker').click();
  await button(demo, 'Choose Flecks').click();
  await button(page, 'Recent').click();
  const recent = page.getByRole('group', { name: 'Recent colors' });
  await expect(recent.getByRole('button')).toHaveCount(1);
  await button(recent, '#CC7799').click();
  await expect(demo.getByRole('textbox', { name: 'Flecks' })).toHaveValue(
    '#CC7799'
  );
  await button(page, 'Palette').click();
  await expect(
    page
      .getByRole('group', { name: 'Palette', exact: true })
      .getByRole('button')
  ).toHaveCount(6);
});

test('picker hides unavailable sampling, ignores a late result and preserves the previous colour', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(globalThis, 'EyeDropper', {
      configurable: true,
      value: undefined,
    });
  });
  await page.goto('/components/color-field');
  const trigger = button(page, 'Choose Base color');
  await trigger.click();
  await expect(button(page, 'Sample screen color')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    Object.defineProperty(globalThis, 'EyeDropper', {
      value: class {
        async open({ signal }: { signal: AbortSignal }) {
          return new Promise((resolve) => {
            signal.addEventListener('abort', () => {
              document.body.dataset.cancelled = 'yes';
              resolve({ sRGBHex: '#123456' });
            });
          });
        }
      },
    });
  });
  await trigger.click();
  await button(page, 'Sample screen color').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('body')).toHaveAttribute('data-cancelled', 'yes');
  await expect(page.getByRole('textbox', { name: 'Base color' })).toHaveValue(
    '#38968B'
  );
});

for (const native of [true, false]) {
  test(`viewport menus, shortcuts and Escape work in ${native ? 'native fullscreen' : 'an embedded editor'}`, async ({
    page,
  }) => {
    if (!native) {
      await page.addInitScript(() => {
        Object.defineProperty(document, 'fullscreenEnabled', { value: false });
      });
    }

    await edit(page);
    const stage = preview(page);
    const enter = button(page, 'Focus preview');
    const exit = button(page, 'Exit focus mode');
    const original = await stage.elementHandle();

    const initialOverflow = await page.evaluate(
      () => document.body.style.overflow
    );

    await enter.click();
    await expect(exit).toBeVisible();
    await expect
      .poll(() =>
        stage.evaluate((element) => document.fullscreenElement === element)
      )
      .toBe(native);
    await expect
      .poll(() =>
        stage.evaluate((el) => {
          const rect = el.getBoundingClientRect();

          return [rect.x, rect.y, rect.width, rect.height];
        })
      )
      .toEqual([0, 0, desktop.width, desktop.height]);
    await button(stage, 'Preview shape, Knot').click();
    await expect(stage.getByRole('menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(stage.getByRole('menu')).toBeHidden();
    await expect(exit).toBeVisible();
    await button(stage, 'Shortcuts').click();
    await expect(
      stage.getByRole('dialog', { name: 'Keyboard shortcuts' })
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(stage.getByRole('dialog')).toBeHidden();
    await expect(exit).toBeVisible();
    await exit.focus();
    await page.keyboard.press('Escape');
    await expect(enter).toBeVisible();
    await expect(button(page, 'Browse presets')).toBeVisible();
    expect(await original!.evaluate((el) => el.isConnected)).toBe(true);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      initialOverflow
    );
    await enter.click();
    await exit.click();
    await expect(enter).toBeFocused();
  });
}

test('overflow keeps small toolbars usable after a landscape resize', async ({
  page,
}) => {
  await page.setViewportSize(phone);
  await edit(page);
  const more = button(page, 'More view controls');
  const bar = slot(page, 'viewport-toolbar');

  async function checkToolbar(size: typeof phone) {
    await page.setViewportSize(size);
    await expect(more).toBeVisible();
    await expect
      .poll(() => bar.evaluate((node) => node.scrollWidth - node.clientWidth))
      .toBe(0);
    await expect(button(page, 'Focus preview')).toHaveCount(1);
  }

  await checkToolbar(phone);
  await checkToolbar({ width: 568, height: 320 });
  await checkToolbar({ width: 390, height: 844 });
  await more.click();
  await button(page, 'Shortcuts').click();
  const shortcuts = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(shortcuts).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(shortcuts).toBeHidden();
  await page.setViewportSize(desktop);
  await expect(more).toBeHidden();
  await expect(button(bar, 'Shortcuts')).toBeVisible();
});

for (const slug of [
  'preset-browser',
  'viewport-toolbar',
  'inspector-section',
  'slider-field',
]) {
  test(`${slug} guide renders at phone and desktop widths and has accessible controls`, async ({
    page,
  }) => {
    await page.goto(`/components/${slug}`);
    await expect(
      page.getByRole('heading', { name: 'Preview', exact: true })
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const result = await new AxeBuilder({ page }).analyze();
    expect(result.violations).toEqual([]);
    await page.setViewportSize(phone);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBe(phone.width);
    await expect
      .poll(() =>
        page
          .locator(
            '[data-slot="preset-browser"],[data-slot="inspector-section"],[data-slot="slider-field"],[data-slot="viewport-toolbar"]'
          )
          .evaluateAll((nodes) =>
            nodes
              .filter((el) => el.scrollWidth > el.clientWidth + 1)
              .map((el) => el.getAttribute('data-slot'))
          )
      )
      .toEqual([]);
  });
}
