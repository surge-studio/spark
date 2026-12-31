import type { Page } from '@playwright/test';

export async function touchInput(page: Page) {
  const session = await page.context().newCDPSession(page);

  async function touch(
    type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
    x?: number,
    y?: number
  ) {
    await session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: x === undefined || y === undefined ? [] : [{ x, y }],
    });

    if (type === 'touchMove') {
      await page.evaluate(() => new Promise(requestAnimationFrame));
    }
  }

  // Move through several rendered frames and slow down at the target.
  // Keep the finger down so each test can check the live value before release.
  async function drag(from: number, to: number, y: number) {
    await touch('touchStart', from, y);
    const move = (t: number) => touch('touchMove', from + (to - from) * t, y);
    await move(0.15);
    await move(0.42);
    await move(0.72);
    await move(0.92);
    await move(0.99);
    await move(1);
  }

  return { touch, drag };
}
