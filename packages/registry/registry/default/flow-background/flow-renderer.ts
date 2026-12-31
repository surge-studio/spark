import { flowResources } from './flow-passes';
import {
  gradientShader,
  feedbackShader,
  compositeShader,
  lightShader,
} from './flow-shaders';

export type FlowPoint = readonly [number, number];

export function createFlowRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  });

  if (!gl) {
    return null;
  }

  let release: (() => void) | null = null;

  try {
    const gpu = flowResources(gl);
    release = gpu.dispose;
    const gradient = gpu.pass(gradientShader);
    const feedback = gpu.pass(feedbackShader);
    const composite = gpu.pass(compositeShader);
    const distortion = gpu.pass(lightShader);
    // Only the composite pass samples a second texture. All other samplers use unit zero.
    composite.use();
    gl.uniform1i(composite.location('uPingPongTexture'), 1);
    const previousPoint = feedback.location('uPreviousMousePos');
    const currentPoint = feedback.location('uMousePos');
    const trailSize = feedback.location('uResolution');
    const lightSize = distortion.location('uResolution');
    const time = distortion.location('uTime');
    const halfFloat = Boolean(gl.getExtension('EXT_color_buffer_float'));

    const textureLimit = Math.max(
      1,
      Math.floor(gl.getParameter(gl.MAX_TEXTURE_SIZE) / 4)
    );

    const base = gpu.target();
    const lit = gpu.target();
    const history = [gpu.target(halfFloat), gpu.target(halfFloat)] as const;

    type Target = typeof base;

    const allocate = (target: Target, width: number, height: number) => {
      target.width = width;
      target.height = height;
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        target.floating ? gl.RGBA16F : gl.RGBA8,
        width,
        height,
        0,
        gl.RGBA,
        target.floating ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
        null
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        target.texture,
        0
      );

      if (
        gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE
      ) {
        throw new Error('Flow framebuffer is incomplete.');
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };

    let feedbackFrames = 0;

    const resize = () => {
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);

      if (base.width && width === canvas.width && height === canvas.height) {
        return;
      }

      canvas.width = width;
      canvas.height = height;
      const halfWidth = Math.max(1, Math.floor(width / 2));
      const halfHeight = Math.max(1, Math.floor(height / 2));

      for (const target of [base, lit]) {
        allocate(
          target,
          Math.min(textureLimit, halfWidth),
          Math.min(textureLimit, halfHeight)
        );
      }

      const feedbackWidth = Math.min(textureLimit, width);
      const feedbackHeight = Math.min(textureLimit, height);

      for (const target of history) {
        allocate(target, feedbackWidth, feedbackHeight);
      }

      feedback.use();
      gl.uniform2f(trailSize, canvas.width, canvas.height);
      distortion.use();
      gl.uniform2f(lightSize, canvas.width, canvas.height);
      gradient.use();
      gpu.draw(base);
      feedbackFrames = 0;
    };

    resize();

    return {
      resize,
      dispose: gpu.dispose,
      draw(frame: number, from: FlowPoint, to: FlowPoint) {
        if (from[0] !== to[0] || from[1] !== to[1]) {
          feedbackFrames = 120;
        }

        let source = base;

        if (feedbackFrames > 0) {
          const next = history[frame % 2];
          const previous = history[(frame + 1) % 2];
          feedback.use();
          gpu.sample(0, previous.texture);
          gl.uniform2f(previousPoint, ...from);
          gl.uniform2f(currentPoint, ...to);
          gpu.draw(next);
          composite.use();
          gpu.sample(0, base.texture);
          gpu.sample(1, next.texture);
          gpu.draw(lit);
          source = lit;
          // Stop simulating once the trail has faded.
          feedbackFrames--;
        }

        distortion.use();
        gpu.sample(0, source.texture);
        gl.uniform1f(time, frame * 0.15);
        gpu.draw();
      },
    };
  } catch {
    release?.();

    return null;
  }
}
