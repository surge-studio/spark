/*! Flow gradient shaders adapted from onlook-dev/onlook at fe4b1fd50a7b.
 * Apache-2.0. See flow-background.LICENSE.txt.
 * The passes below specialize the scene's fixed settings and output luminance.
 */

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragColor;`;

export const gradientShader = `${fragment}
void main() {
  const float angle = (0.0783 - 0.5) * 6.2831853;
  vec2 p = uv - 0.5;
  float position = 0.5 + dot(p, vec2(cos(angle), -sin(angle)));
  float stop = abs(mod(position, 2.0) - 1.0);
  float t = clamp(stop * 2.0, 0.0, 1.0);
  // The original gradient interpolates between neutral tones in Oklab.
  float cone = (1.0 - t) * (1.0 + 0.025 * t * (1.0 - t));
  float gray = (21.0 / 255.0) * pow(cone, 3.0 / 2.2);
  float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  fragColor = vec4(vec3(gray + dither * 0.005), 1.0);
}`;

const rotation = `
const float tau = 6.2831853;
mat2 rot(float angle) {
  return mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
}`;

export const feedbackShader = `${fragment}
uniform sampler2D uPingPongTexture;
uniform vec2 uPreviousMousePos, uMousePos, uResolution;
${rotation}

vec3 hsvToRgb(float hue) {
  vec3 p = abs(fract(hue + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0);
  return clamp(p - 1.0, 0.0, 1.0);
}

float hue(vec3 color) {
  vec4 k = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(color.bg, k.wz), vec4(color.gb, k.xy), step(color.b, color.g));
  vec4 q = mix(vec4(p.xyw, color.r), vec4(color.r, p.yzx), step(p.x, color.r));
  return abs(q.z + (q.w - q.y) / (6.0 * (q.x - min(q.w, q.y)) + 1e-10));
}

vec2 liquify(vec2 p, float aspect) {
  p.x *= aspect;
  for (int i = 1; i <= 5; ++i) {
    float n = float(i);
    p *= rot(n * tau / 5.0);
    p += 0.0025 * vec2(cos(n * 6.0 * p.y), sin(n * 6.0 * p.x));
  }
  p.x /= aspect;
  return p;
}

vec3 trail(vec2 from, vec2 to, vec2 pixel, vec2 scale, float radius) {
  vec2 delta = to - from;
  vec2 dir = delta * scale;
  float len = length(delta);
  float angle = len > 0.0 ? atan(dir.y, dir.x) : 0.0;
  vec2 axis = len > 0.0 ? (delta / len) * scale : vec2(0.0);
  float along = clamp(dot((pixel - from) * scale, axis), 0.0, len * scale.x);
  float dist = distance(pixel, from * scale + axis * along);
  float falloff = (1.0 + radius) * radius / (dist + radius);
  return pow(hsvToRgb(angle / tau), vec3(2.2)) * pow(falloff, 6.0);
}

vec3 sampleLinear(vec2 p) {
  return pow(texture(uPingPongTexture, p).rgb, vec3(2.2));
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 scale = vec2(aspect, 1.0);
  vec3 last = texture(uPingPongTexture, uv).rgb;
  float strength = pow(max(max(last.r, last.g), last.b), 2.2);
  float angle = hue(last) * tau;
  vec2 dir = vec2(cos(angle), sin(angle));
  vec2 p = uv - dir * 0.03 * strength;
  p = mix(p, liquify(p - dir * 0.005, aspect), (1.0 - strength) * 0.25);

  float dist = length((uMousePos - uPreviousMousePos) * scale);
  int steps = int(max(12.0, dist * 24.0));
  float radius = mix(0.1, 0.7, 0.528 * clamp(dist, 0.7, 1.3));
  vec3 ink = vec3(0.0);
  for (int i = 0; i <= min(steps, 24); ++i) {
    vec2 from = mix(uPreviousMousePos, uMousePos, float(max(i - 1, 0)) / float(steps));
    vec2 to = mix(uPreviousMousePos, uMousePos, float(i) / float(steps));
    ink += trail(from, to, uv * scale, scale, radius);
  }
  ink /= float(min(steps, 50) + 1);

  vec2 blur = vec2(0.005, 0.0);
  vec3 history = (sampleLinear(p) + sampleLinear(p + blur.xy) +
    sampleLinear(p - blur.xy) + sampleLinear(p + blur.yx) + sampleLinear(p - blur.yx)) * 0.2;
  vec3 color = mix(history, ink, clamp(length(ink) * dist, 0.0, 1.0));
  fragColor = vec4(pow(color * pow(0.5, 0.2), vec3(1.0 / 2.2)), 1.0);
}`;

export const compositeShader = `${fragment}
precision highp int;
uniform sampler2D uTexture, uPingPongTexture;

float dither(vec2 p) {
  uvec2 v = floatBitsToUint(p) * 1664525u + 1013904223u;
  v.x += v.y * v.y * 1664525u + 1013904223u;
  v.y += v.x * v.x * 1664525u + 1013904223u;
  v ^= v >> 16;
  v.x += v.y * v.y * 1664525u + 1013904223u;
  v.y += v.x * v.x * 1664525u + 1013904223u;
  return (float(v.x ^ v.y) / float(0xffffffffu) - 0.5) / 255.0;
}

void main() {
  vec3 trail = texture(uPingPongTexture, uv).rgb;
  float value = max(max(trail.r, trail.g), trail.b);
  vec3 ink = 2.5 * value * mix(trail, vec3(245.0, 0.0, 50.0) / 255.0, 0.5);
  vec3 base = texture(uTexture, uv).rgb;
  fragColor = vec4(base + (ink + dither(gl_FragCoord.xy)) * value, 1.0);
}`;

export const lightShader = `${fragment}
uniform sampler2D uTexture;
uniform float uTime;
uniform vec2 uResolution;
${rotation}

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.11369, 0.13787));
  p += dot(p, p.yxz + 19.19);
  return -1.0 + 2.0 * fract((p.xxy + p.yzz) * p.zyx);
}

float perlin(vec3 p) {
  vec3 cell = floor(p);
  vec3 f = fract(p);
  vec3 w = f * f * (3.0 - 2.0 * f);
  const vec2 k = vec2(0.0, 1.0);
  float x00 = mix(dot(f, hash33(cell)), dot(f - k.yxx, hash33(cell + k.yxx)), w.x);
  float x10 = mix(dot(f - k.xyx, hash33(cell + k.xyx)), dot(f - k.yyx, hash33(cell + k.yyx)), w.x);
  float x01 = mix(dot(f - k.xxy, hash33(cell + k.xxy)), dot(f - k.yxy, hash33(cell + k.yxy)), w.x);
  float x11 = mix(dot(f - k.xyy, hash33(cell + k.xyy)), dot(f - k.yyy, hash33(cell + k.yyy)), w.x);
  return mix(mix(x00, x10, w.y), mix(x01, x11, w.y), w.z);
}

float fbm(vec3 p) {
  float value = 0.0;
  float amplitude = 0.25;
  for (int i = 0; i < 6; ++i) {
    value += amplitude * perlin(p);
    p.xy = p.xy * rot(0.5) * 2.5 + 100.0;
    amplitude *= 0.594;
  }
  return value;
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = (uv - vec2(0.5685640362, 0.6510996119)) * vec2(aspect, 1.0);
  p = rot(-0.135 * tau) * p * (1.8 * aspect / (aspect + 1.0));
  p -= uTime * 0.0072;
  float t = uTime * 0.025;
  vec2 r = vec2(fbm(vec3(p + vec2(1.7, 9.2), t)), fbm(vec3(p + vec2(8.2, 1.3), t)));
  vec2 offset = 0.31 * (2.0 * fbm(vec3(p + r, t)) + r);
  vec3 color = texture(uTexture, uv + offset).rgb;
  float light = dot(color, vec3(0.2126, 0.7152, 0.0722));
  fragColor = vec4(vec3(light), 1.0);
}`;
