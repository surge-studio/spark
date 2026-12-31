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
    const gl = element.getContext('webgl2');

    if (!gl) {
      throw new Error('The preview has no WebGL 2 context');
    }

    const program = gl.getParameter(gl.CURRENT_PROGRAM);
    const texture = gl.getParameter(gl.TEXTURE_BINDING_2D);

    if (!(program instanceof WebGLProgram && texture instanceof WebGLTexture)) {
      throw new Error('The preview must bind a program and a texture');
    }

    const clock = gl.getUniformLocation(program, 'uTime');

    if (!clock) {
      throw new Error('The flow shader has no uTime uniform');
    }

    return { gl, program, texture, clock };
  });

  const time = () =>
    base.evaluate(({ gl, program, clock }) => {
      const value = gl.getUniform(program, clock);

      if (!Number.isFinite(value)) {
        throw new Error('The flow clock must be a finite number');
      }

      return value;
    });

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
