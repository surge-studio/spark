import { expect, test, type Locator } from '@playwright/test';

const themeOption = (scope: Locator, name: string) =>
  scope.getByRole('radio', { name, exact: true });

async function rgb(element: Locator) {
  // A 1px sRGB canvas normalises the browser's RGB, Oklch and Lab serialisations.
  return element.evaluate((node) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d')!;
    context.fillStyle = getComputedStyle(node).backgroundColor;
    context.fillRect(0, 0, 1, 1);

    return [...context.getImageData(0, 0, 1, 1).data];
  });
}

test('the neutral workspace honours scoped shadcn tokens without changing the artwork', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('spark-theme', 'dark'));
  await page.goto('/editor');
  // Enter leaves the pointer away from Export, which occupies the same spot.
  await page
    .getByRole('button', { name: 'Open editor', exact: true })
    .press('Enter');
  const preview = page.locator('[data-slot=preview-after] canvas');

  const pixels = () =>
    preview.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

  await expect
    .poll(() => preview.evaluate((canvas: HTMLCanvasElement) => canvas.width))
    .toBeGreaterThan(300);
  const before = await pixels();
  const workspace = page.locator('.studio-theme').first();
  const inspector = page.getByRole('complementary', { name: 'Inspector' });
  const range = inspector.locator('[data-slot=slider-range]').first();
  const swatch = page.getByRole('button', { name: 'Choose Base color' });
  const background = await rgb(page.locator('body'));
  expect(await rgb(workspace)).toEqual([10, 10, 10, 255]);
  expect(await rgb(inspector)).toEqual([23, 23, 23, 255]);
  expect(await rgb(range)).toEqual([250, 250, 250, 255]);
  const materialColor = await rgb(swatch);

  const theme = await page.addStyleTag({
    content: `
    .dark .studio-theme {
      --primary: #83dfcf;
      --primary-foreground: #0c2622;
      --popover: #252126;
      --popover-foreground: #eee5f2;
      --card: #161616;
      --ring: var(--primary);
    }
  `,
  });

  const exportButton = page.getByRole('button', { name: 'Export' });
  await expect(exportButton).toHaveCSS(
    'background-color',
    'rgb(131, 223, 207)'
  );
  await expect(exportButton).toHaveCSS('color', 'rgb(12, 38, 34)');
  await expect(range).toHaveCSS('background-color', 'rgb(131, 223, 207)');
  await expect(inspector).toHaveCSS('background-color', 'rgb(22, 22, 22)');
  expect(await rgb(swatch)).toEqual(materialColor);
  expect(await rgb(page.locator('body'))).toEqual(background);
  expect((await pixels()) === before).toBe(true);

  const checkPanel = async (button: Locator, panel: Locator) => {
    await button.click();
    await expect(panel).toHaveCSS('background-color', 'rgb(37, 33, 38)');
    await expect(panel).toHaveCSS('color', 'rgb(238, 229, 242)');
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  };

  await checkPanel(swatch, page.getByRole('dialog', { name: 'Base color' }));
  await checkPanel(exportButton, page.getByRole('menu'));
  await checkPanel(
    page.getByRole('button', { name: 'Surge projects' }),
    page.getByRole('dialog', { name: 'Surge projects' })
  );
  await theme.evaluate((element) => {
    element.parentNode?.removeChild(element);
  });
  expect(await rgb(range)).toEqual([250, 250, 250, 255]);
  await page.getByRole('radio', { name: 'Light', exact: true }).click();
  await expect(page.locator('html')).toHaveClass(/light/u);
  expect(await rgb(workspace)).toEqual([250, 250, 250, 255]);
  expect(await rgb(inspector)).toEqual([255, 255, 255, 255]);
  expect(await rgb(range)).toEqual([23, 23, 23, 255]);
  expect(await rgb(swatch)).toEqual(materialColor);
  expect((await pixels()) === before).toBe(true);
  await expect(page.locator('.stage')).toHaveCSS(
    'background-image',
    /radial-gradient/u
  );
});

test('theme controls share a preference, track System and support arrow keys', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/components/theme-switcher');
  const header = page.getByRole('banner');
  const demo = page.locator('[data-preview=example]');
  const html = page.locator('html');
  const toggle = demo.getByRole('button', { name: 'Dark mode' });
  await expect(themeOption(header, 'Dark')).toBeChecked();
  await themeOption(header, 'Dark').press('ArrowLeft');
  await expect(themeOption(header, 'System')).toBeFocused();
  await expect(themeOption(demo, 'System')).toBeChecked();
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html).toHaveClass(/light/u);
  await expect(themeOption(header, 'System')).toBeChecked();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.press('Space');
  await expect(html).toHaveClass(/dark/u);
  await expect(toggle).toBeFocused();
  await expect(themeOption(header, 'Dark')).toBeChecked();
  await themeOption(demo, 'Light').click();
  await expect(themeOption(header, 'Light')).toBeChecked();
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.reload();
  await expect(themeOption(header, 'Light')).toBeChecked();
  await expect(html).toHaveClass(/light/u);
});

test('the compact theme button fits at 320px and keeps edits when switching and resizing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/editor');
  const header = page.getByRole('banner');
  const toggle = header.getByRole('button', { name: 'Dark mode' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await page.getByRole('button', { name: 'Open editor' }).click();
  const input = page.getByRole('spinbutton', { name: 'Roughness' });
  await input.fill('61');
  await input.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  const home = header.getByRole('link', { name: 'Spark homepage' });
  const brand = await home.boundingBox();
  const control = await toggle.boundingBox();
  expect(brand!.x + brand!.width).toBeLessThanOrEqual(control!.x);
  await toggle.click();
  await expect(input).toHaveValue('61');
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(header.getByRole('radio', { name: 'Dark' })).toBeChecked();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(input).toHaveValue('38');
});

test('the docs colour example generates scoped CSS and resets at phone width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs#theming');
  const example = page.getByRole('group', { name: 'Theme preview' });
  const color = example.getByRole('textbox', { name: 'Primary', exact: true });
  const range = example.locator('[data-slot=slider-range]');
  const siteColor = await rgb(page.locator('body'));
  await color.fill('83dfcf');
  await color.press('Enter');
  await expect(range).toHaveCSS('background-color', 'rgb(131, 223, 207)');
  const code = example.locator('pre');
  await expect(code).toHaveText(
    '.my-tool.dark { --primary: #83DFCF; --primary-foreground: #000; --ring: var(--primary); }'
  );
  await example.getByRole('button', { name: 'Copy CSS' }).click();
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toEqual(await code.textContent());
  await color.fill('123');
  await color.press('Enter');
  await expect(code).toContainText('--primary-foreground: #FFF');
  await example
    .getByRole('button', { name: 'Reset Primary to #FAFAFA' })
    .click();
  await expect(color).toHaveValue('#FAFAFA');
  expect(await rgb(page.locator('body'))).toEqual(siteColor);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390
  );
});
