import { expect, test } from '@playwright/test';

test('flow renders a still frame for reduced motion and draws a pointer trail when animated', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components/flow-background');
  const canvas = page.locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toHaveCSS('opacity', '1');

  const base = await canvas.evaluateHandle((element: HTMLCanvasElement) => {
    const gl = element.getContext('webgl2')!;

    return {
      gl,
      program: gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram,
      texture: gl.getParameter(gl.TEXTURE_BINDING_2D) as WebGLTexture,
    };
  });

  const time = () =>
    base.evaluate(
      ({ gl, program }) =>
        gl.getUniform(
          program,
          gl.getUniformLocation(program, 'uTime')!
        ) as number
    );

  expect(await time()).toBe(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(time).toBeGreaterThan(0);

  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width / 4, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, {
    steps: 6,
  });
  // The distortion pass switches from the base gradient to the composited trail.
  await expect
    .poll(() =>
      base.evaluate(
        ({ gl, texture }) => gl.getParameter(gl.TEXTURE_BINDING_2D) !== texture
      )
    )
    .toBe(true);
  expect(await base.evaluate(({ gl }) => gl.getError())).toBe(0);
});

test('context loss reveals the fallback and keeps foreground links usable', async ({
  page,
}) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveCSS('opacity', '1');
  await canvas.evaluate((element: HTMLCanvasElement) => {
    element
      .getContext('webgl2')!
      .getExtension('WEBGL_lose_context')!
      .loseContext();
  });
  await expect(canvas).toHaveCSS('opacity', '0');
  await expect(canvas.locator('..')).toHaveCSS(
    'background-image',
    /linear-gradient/u
  );
  await page.getByRole('link', { name: 'Open docs' }).click();
  await expect(page).toHaveURL(/\/docs$/u);
});
