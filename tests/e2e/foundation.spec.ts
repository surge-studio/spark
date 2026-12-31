import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function preview(page: Page, name: string) {
  await page.goto(`/components/${name}`);
  const sample = page.locator(`[data-preview="${name}"]`);
  await expect(sample).toBeVisible();

  return sample;
}

test('command filters, announces an empty list and executes the highlighted item', async ({
  page,
}) => {
  const sample = await preview(page, 'command');
  const input = sample.getByRole('combobox');
  await input.fill('no such command');
  await expect(
    sample.locator('[aria-live="polite"]').getByText('No actions found')
  ).toBeVisible();
  await expect(sample.getByRole('listbox')).toBeHidden();

  const results = await new AxeBuilder({ page })
    .include('[data-preview="command"]')
    .analyze();

  expect(results.violations).toEqual([]);
  await expect(sample.getByText('Layers')).toBeHidden();
  await input.fill('la');
  await expect(sample.getByRole('option')).toHaveCount(2);
  await expect(sample.getByText('No actions found')).toBeHidden();
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(
    sample.getByRole('status').filter({ hasText: 'Selected' })
  ).toHaveText('Selected Flatten image');
  await input.fill('LAYER');
  await sample.getByRole('option', { name: 'Duplicate layer' }).click();
  await expect(
    sample.getByRole('status').filter({ hasText: 'Selected' })
  ).toHaveText('Selected Duplicate layer');
});

test('combobox keeps an early search and its caret when the guide hydrates', async ({
  page,
}) => {
  const scripts = Promise.withResolvers<void>();
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await scripts.promise;
    await route.continue();
  });
  const input = page.getByRole('combobox', { name: 'Find a material' });

  try {
    await page.goto('/components/combobox', { waitUntil: 'commit' });
    await input.fill('brus');
    await input.press('ArrowLeft');
    await expect(input).toHaveJSProperty('selectionStart', 3);
  } finally {
    scripts.resolve();
  }

  await expect(page.getByRole('option')).toHaveText('Brushed steel');
  await expect(input).toHaveValue('brus');
  await expect(input).toBeFocused();
  await expect(input).toHaveJSProperty('selectionStart', 3);
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(input).toHaveValue('Brushed steel');
});

test('combobox supports typing, selection and clearing without leaving the field', async ({
  page,
}) => {
  const sample = await preview(page, 'combobox');
  const input = sample.getByRole('combobox', { name: 'Find a material' });
  await input.fill('brus');
  await expect(page.getByRole('option')).toHaveText('Brushed steel');
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(input).toHaveValue('Brushed steel');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await sample.getByRole('button', { name: 'Clear selection' }).click();
  await expect(input).toHaveValue('');
  await sample.getByRole('button', { name: 'Show options' }).click();
  await expect(input).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('option')).toHaveCount(5);
  await page.keyboard.press('Escape');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('listbox')).toBeHidden();
});

test('the form links its label, blocks missing names and submits the corrected value', async ({
  page,
}) => {
  const sample = await preview(page, 'form');
  const input = sample.getByRole('textbox', { name: 'Project name' });
  await sample.getByRole('button', { name: 'Save name' }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(sample.getByRole('alert')).toHaveText('Enter a project name.');
  await input.fill('Limestone');
  await input.press('Enter');
  await expect(sample.getByRole('alert')).toBeHidden();
  await expect(sample.getByRole('status')).toHaveText('Saved Limestone');
});

test('checkbox, radio and select follow standard keyboard behaviour', async ({
  page,
}) => {
  const checkbox = (await preview(page, 'checkbox')).getByRole('checkbox', {
    name: 'Keep proportions',
  });

  await expect(checkbox).toBeChecked();
  await checkbox.press('Space');
  await expect(checkbox).not.toBeChecked();
  const radios = await preview(page, 'radio-group');
  await radios.getByRole('radio', { name: '2K textures' }).press('ArrowDown');
  await expect(
    radios.getByRole('radio', { name: '4K textures' })
  ).toBeChecked();

  const selection = (await preview(page, 'select')).getByRole('combobox', {
    name: 'Blend mode',
  });

  await selection.press('Enter');
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(selection.locator('[data-slot=select-value]')).toHaveText(
    'Multiply'
  );
});

test('questionnaire collects a choice as form data and can start again', async ({
  page,
}) => {
  const sample = await preview(page, 'questionnaire');
  await sample.getByRole('radio', { name: 'Texture set' }).check();
  await sample.getByRole('button', { name: 'Confirm' }).click();
  await expect(sample.getByRole('status')).toHaveText('Texture set selected');
  await sample.getByRole('button', { name: 'Start again' }).click();
  await expect(
    sample.getByText('Choose an output', { exact: true })
  ).toBeVisible();
});

test('accordion and collapsible preserve the expected open state and input values', async ({
  page,
}) => {
  const sample = await preview(page, 'accordion');
  await sample.getByRole('button', { name: 'Lighting' }).press('Enter');
  await expect(sample.getByRole('button', { name: 'Surface' })).toHaveAttribute(
    'aria-expanded',
    'false'
  );
  await expect(sample.getByText('Softbox', { exact: false })).toBeVisible();
  const details = await preview(page, 'collapsible');
  const trigger = details.getByRole('button', { name: /Advanced settings/u });
  await trigger.click();
  const profile = details.getByRole('checkbox');
  await profile.uncheck();
  await trigger.click();
  await expect(profile).toBeHidden();
  await trigger.click();
  await expect(profile).not.toBeChecked();
});

test('date picker changes the current day and restores focus at phone width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 790 });
  const sample = await preview(page, 'date-picker');
  const button = sample.getByRole('button', { name: 'Review date' });
  await button.press('Enter');
  const calendar = page.locator('[data-slot=calendar]');
  const day = calendar.getByRole('button', { name: /September 16/u });
  await expect(day).toBeFocused();
  await day.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(button).toHaveText('Sep 17, 2026');
  await expect(button).toBeFocused();
  await button.click();
  await expect(calendar).toBeInViewport({ ratio: 0.99 });
  await page.keyboard.press('Escape');
  await expect(calendar).toBeHidden();
  await expect(button).toBeFocused();
});

test('sortable data table exposes sort direction and changes row order', async ({
  page,
}) => {
  const sample = await preview(page, 'data-table');
  const heading = sample.getByRole('columnheader', { name: 'Material' });
  await heading.getByRole('button').press('Enter');
  await expect(heading).toHaveAttribute('aria-sort', 'ascending');
  await expect(sample.getByRole('row').nth(1)).toContainText('Basalt');
  await heading.getByRole('button').click();
  await expect(heading).toHaveAttribute('aria-sort', 'descending');
  await expect(sample.getByRole('row').nth(1)).toContainText('Walnut');
});

test('sheet, drawer and confirmation dialog dismiss and retain their state', async ({
  page,
}) => {
  const sheet = (await preview(page, 'sheet')).getByRole('button', {
    name: 'View settings',
  });

  await sheet.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('checkbox', { name: 'Contact shadows' }).uncheck();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeFocused();
  await sheet.click();
  await expect(dialog.getByRole('checkbox')).not.toBeChecked();
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(dialog).toBeHidden();

  const drawer = (await preview(page, 'drawer')).getByRole('button', {
    name: /Resolution/u,
  });

  await drawer.click();
  await dialog.getByRole('button', { name: '4K' }).click();
  await expect(drawer).toContainText('4K');
  await expect(drawer).toBeFocused();

  const clear = (await preview(page, 'alert-dialog')).getByRole('button', {
    name: 'Clear history',
  });

  await clear.click();
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Cancel' })
    .click();
  await expect(clear).toBeFocused();
});

test('context menu, menubar and toast perform their actions', async ({
  page,
}) => {
  const menu = await preview(page, 'context-menu');
  await menu.getByText('Layer unlocked').click({ button: 'right' });
  await page.getByRole('menuitemcheckbox', { name: 'Lock layer' }).click();
  await expect(menu.getByText('Layer locked')).toBeVisible();
  const bar = await preview(page, 'menubar');
  await bar.getByText('Zoom', { exact: true }).click();
  await page.getByRole('menuitem', { name: '200%' }).click();
  await expect(bar.getByRole('status')).toContainText('200%');
  await (
    await preview(page, 'toast')
  )
    .getByRole('button', { name: 'Show toast' })
    .click();
  await expect(
    page.getByText('Preset saved', { exact: true }).first()
  ).toBeVisible();
  await page.locator('[data-slot=toast-close]').click();
  await expect(page.locator('[data-slot=toast]')).toBeHidden();
});

test('preview, npm example and editable source point to the same component', async ({
  page,
}) => {
  await preview(page, 'input-group');
  const snippet = page.getByRole('tabpanel').locator('pre').last();
  await expect(snippet).toContainText("from '@/components/ui/input-group'");
  await page.getByRole('tab', { name: 'npm package' }).click();
  await expect(snippet).toContainText("from '@surge-studio/spark'");
  await expect(snippet).not.toContainText('@spark/registry');
  await page.getByRole('button', { name: 'Copy example', exact: true }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("from '@surge-studio/spark'");
  expect(copied).toContain('Canvas width');
});

test('a guide is findable by its React name and keeps its sidebar position', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1320, height: 760 });
  await page.goto('/components/typography');
  const aside = page.getByRole('complementary');
  await expect(aside.getByRole('link', { name: 'Typography' })).toBeInViewport({
    ratio: 1,
  });
  expect(await page.evaluate(() => globalThis.scrollY)).toEqual(0);
  const search = aside.getByRole('searchbox', { name: 'Search guides' });
  await search.fill('DatePicker');
  await expect(aside.getByRole('link')).toHaveCount(1);
  await search.press('Enter');
  await expect(page).toHaveURL(/\/components\/date-picker$/u);
  await expect(search).toHaveValue('');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByText('Documentation', { exact: true }).click();
  const mobile = page.getByRole('navigation', { name: 'Documentation' });
  await mobile.getByRole('searchbox').fill('ColourField');
  await mobile.getByRole('link', { name: 'Color Field' }).click();
  await expect(page).toHaveURL(/\/components\/color-field$/u);
  await expect(mobile).toBeHidden();
});

test('the gallery keeps previews aligned, filters a subsection and defers distant controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 910 });
  await page.goto('/components');
  await expect(page.locator('[data-preview="calendar"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Data display' }).click();
  const calendar = page.locator('[data-preview="calendar"]');
  await expect(calendar.getByRole('grid')).toBeVisible();
  const headings = page.locator('main section >h2');

  const rows = await headings.evaluateAll((nodes) =>
    nodes.slice(0, 3).map((node) => node.getBoundingClientRect().y)
  );

  expect(new Set(rows).size).toBe(1);
  await expect(page.locator('[data-preview="carousel"]')).toBeVisible();

  const overflow = await page
    .locator('main section:has(> h2)')
    .evaluateAll((sections) =>
      sections
        .filter((section) => section.scrollWidth > section.clientWidth + 1)
        .map((section) => section.lastElementChild?.textContent)
    );

  expect(overflow).toEqual([]);
  await page
    .getByRole('searchbox', { name: 'Search components' })
    .fill('DataTable');
  await expect(headings).toHaveText('Data Table');
  await expect(page.getByRole('table', { name: 'Texture sets' })).toBeVisible();
  await expect(page).toHaveURL(/category=display&q=DataTable/u);
});

test('arrow keys page through finishes and adjust the split view', async ({
  page,
}) => {
  const carousel = await preview(page, 'carousel');
  const previous = carousel.getByRole('button', { name: 'Previous slide' });
  const next = carousel.getByRole('button', { name: 'Next slide' });
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();
  await next.press('ArrowRight');
  await expect(previous).toBeEnabled();
  await next.click();
  await expect(next).toBeDisabled();
  await previous.press('ArrowLeft');
  await expect(next).toBeEnabled();
  await previous.click();
  await expect(previous).toBeDisabled();

  const panels = await preview(page, 'resizable');
  const separator = panels.getByRole('separator', { name: 'Resize layers' });
  await expect(separator).toBeVisible();

  const width = () =>
    panels
      .getByText('Layers', { exact: true })
      .evaluate((el) => el.clientWidth);

  const initial = await width();
  await separator.press('ArrowRight');
  await expect.poll(width).toBeGreaterThan(initial);
  await separator.press('ArrowLeft');
  await expect.poll(width).toBeCloseTo(initial, -1);
});

test('fields retain their labels and the default Vega control height', async ({
  page,
}) => {
  const field = await preview(page, 'field');
  const prefix = field.getByRole('textbox', { name: 'File prefix' });
  await expect(prefix).toHaveAccessibleDescription(
    'Applied to every exported map.'
  );
  await field.getByText('File prefix').click();
  await expect(prefix).toBeFocused();
  await expect(prefix).toHaveCSS('height', '36px');
  const group = await preview(page, 'input-group');
  await group.getByText('px', { exact: true }).click();
  await expect(
    group.getByRole('textbox', { name: 'Canvas width' })
  ).toBeFocused();
  await expect(group.locator('[data-slot="input-group"]')).toHaveCSS(
    'height',
    '36px'
  );
  const buttons = await preview(page, 'button-group');
  const zoom = buttons.getByRole('button', { name: 'Zoom in' });
  await expect(zoom).toHaveCSS('height', '36px');
  await zoom.click();
  await buttons
    .getByRole('button', { name: 'Zoom 125%, reset zoom' })
    .press('Enter');
  await expect(
    buttons.getByRole('button', { name: 'Zoom 100%, reset zoom' })
  ).toBeVisible();
});

test('copy controls confirm success and offer manual selection when clipboard access is missing', async ({
  page,
}) => {
  const example = await preview(page, 'code-block');
  await example.getByRole('button', { name: 'Copy' }).click();
  await expect(example.getByRole('button', { name: 'Copied' })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe('roughness = 0.42\nmetallic = 0.86');
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    })
  );
  await page.getByRole('button', { name: 'Copy example', exact: true }).click();
  await expect(
    page.getByText('Clipboard unavailable.', { exact: false })
  ).toBeVisible();
});
