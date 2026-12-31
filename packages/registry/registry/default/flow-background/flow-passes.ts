// A single full-screen triangle drives all four gradient and trail passes.
const positions = `#version 300 es
out vec2 uv;
const vec2 corners[3] = vec2[3](vec2(-1.,-1.), vec2(3.,-1.), vec2(-1.,3.));
void main() {
  vec2 corner = corners[gl_VertexID];
  gl_Position = vec4(corner, 0., 1.);
  uv = .5 * (corner + 1.);
}`;

export function flowResources(gl: WebGL2RenderingContext) {
  const programs: WebGLProgram[] = [];
  const textures: WebGLTexture[] = [];
  const buffers: WebGLFramebuffer[] = [];

  function shader(kind: number, code: string) {
    const stage = gl.createShader(kind);

    if (!stage) {
      throw new Error('Flow shader allocation failed.');
    }

    gl.shaderSource(stage, code);
    gl.compileShader(stage);

    if (gl.getShaderParameter(stage, gl.COMPILE_STATUS)) {
      return stage;
    }

    const reason = gl.getShaderInfoLog(stage);
    gl.deleteShader(stage);
    throw new Error(reason || 'Invalid flow shader.');
  }

  const vertex = shader(gl.VERTEX_SHADER, positions);

  function pass(fragment: string) {
    const handle = gl.createProgram();

    if (!handle) {
      throw new Error('Flow pass allocation failed.');
    }

    programs.push(handle);
    const stage = shader(gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(handle, vertex);
    gl.attachShader(handle, stage);
    gl.linkProgram(handle);
    gl.detachShader(handle, stage);
    gl.detachShader(handle, vertex);
    gl.deleteShader(stage);

    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(handle) || 'Invalid flow pass.');
    }

    return {
      use: () => gl.useProgram(handle),
      location: (name: string) => gl.getUniformLocation(handle, name),
    };
  }

  function target(floating = false) {
    const framebuffer = gl.createFramebuffer();

    if (!framebuffer) {
      throw new Error('Flow buffer allocation failed.');
    }

    buffers.push(framebuffer);
    const texture = gl.createTexture();

    if (!texture) {
      throw new Error('Flow texture allocation failed.');
    }

    textures.push(texture);
    gl.bindTexture(gl.TEXTURE_2D, texture);

    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
    }

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

    return { framebuffer, texture, floating, width: 0, height: 0 };
  }

  function sample(slot: number, texture: WebGLTexture) {
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  }

  function draw(destination?: ReturnType<typeof target>) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, destination?.framebuffer ?? null);
    gl.viewport(
      0,
      0,
      destination?.width ?? gl.drawingBufferWidth,
      destination?.height ?? gl.drawingBufferHeight
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function dispose() {
    gl.useProgram(null);

    for (const buffer of buffers) {
      gl.deleteFramebuffer(buffer);
    }

    for (const texture of textures) {
      gl.deleteTexture(texture);
    }

    for (const program of programs) {
      gl.deleteProgram(program);
    }

    gl.deleteShader(vertex);
  }

  return { pass, target, sample, draw, dispose };
}
