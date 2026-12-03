#version 300 es
precision highp float;

uniform vec2 uRes;
uniform vec2 uCss;
uniform float uTime;
uniform float uOriginX;
uniform float uOriginY;
uniform float uProgress;
uniform vec3 uFloor;
uniform vec3 uBase;
uniform vec3 uMid;
uniform vec3 uGlow;
uniform vec3 uHaze;

out vec4 outColor;

vec2 hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash(cell), f);
  float b = dot(hash(cell + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash(cell + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash(cell + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 flow(vec2 p, float t) {
  return vec2(
    noise(p + vec2(0.0, -t * 0.21)) + 0.5 * noise(p * 2.03 + vec2(7.1, t * 0.16)),
    noise(p + vec2(31.7 + t * 0.17, 9.2)) + 0.5 * noise(p * 1.97 - vec2(t * 0.14, 3.3))
  );
}

float arc(vec2 px, vec2 center, float radius) {
  float edge = abs(length(px - center) - radius);
  return 1.0 - smoothstep(0.0, 1.3, edge);
}

void main() {
  vec2 px = gl_FragCoord.xy * (uCss / uRes);
  vec2 uv = px / uCss;
  float unit = uCss.y;
  vec2 origin = vec2(uOriginX, uCss.y - uOriginY);
  vec2 p = (px - origin) / unit;
  float t = uTime;
  float open = uProgress;

  float anchor = smoothstep(0.0, 0.55, length(p));
  vec2 q = p + flow(p * 1.05 + 2.3, t) * 0.5 * anchor;
  q += flow(q * 2.1 - 5.7, t * 1.35) * 0.12 * anchor;
  float r = length(q);
  float lift = q.y / (r + 0.0001);
  float up = smoothstep(-0.7, 0.5, lift);
  float angle = atan(q.x, q.y);
  float crown = 1.0 - open * 0.62 * exp(-pow(angle / 0.6, 2.0));

  float cone = mix(
    1.0,
    exp(-pow(angle / mix(0.74, 1.1, open), 2.0)),
    smoothstep(0.0, 0.34, r)
  );
  float reach = mix(0.58, 0.42, open);
  float bloom =
    exp(-pow(r / reach, 1.6)) * mix(0.25, 1.0, cone) * mix(0.8, 0.3, open);

  float phase =
    r * 2.3 - t * 0.3 - open * 1.3 +
    noise(q * 1.2 + vec2(0.0, -t * 0.1)) * 1.6;
  float band = 0.5 + 0.5 * sin(phase * 3.14159265);
  float veil =
    pow(band, 3.6) * exp(-r * 1.2) * up * crown * smoothstep(0.1, 0.46, r);

  float sway = noise(vec2(uv.x * 2.2 + t * 0.08, t * 0.06 + 1.7));
  float ceiling =
    smoothstep(
      0.7,
      1.14,
      uv.y + sway * 0.16 + abs(uv.x - 0.5) * 0.14 + (uv.x - 0.5) * 0.1
    ) * 0.9;

  float ray = noise(vec2(angle * 6.5, t * 0.2));
  ray =
    pow(clamp(ray * 1.5 + 0.3, 0.0, 1.0), 2.4) *
    exp(-r * 1.5) * smoothstep(0.05, 0.32, r) * up * 0.3;

  float light =
    1.0 -
    (1.0 - min(bloom, 0.95)) *
    (1.0 - min(veil * 0.95, 0.95)) *
    (1.0 - ceiling) *
    (1.0 - ray);
  light *= mix(0.94, 1.06, open);
  float corner =
    smoothstep(0.55, 0.0, uv.y) * smoothstep(0.16, 0.56, abs(uv.x - 0.5));
  light *= 1.0 - corner * 0.85;

  vec3 color = uBase;
  color = mix(color, uMid, smoothstep(0.0, 0.36, light));
  color = mix(color, uGlow, smoothstep(0.26, 0.7, light));
  color = mix(color, uHaze, smoothstep(0.68, 1.0, light) * 0.62);
  color = mix(uFloor, color, smoothstep(0.0, 0.2, uv.y));

  vec2 pivot = vec2(uCss.x * 1.08, uCss.y * 1.32);
  float lines =
    arc(px, pivot, unit * 0.62) * 0.5 +
    arc(px, pivot, unit * 0.86) * 0.75 +
    arc(px, vec2(uCss.x * -0.1, uCss.y * 1.6), unit * 0.98) * 0.4;
  color = mix(color, uHaze, lines * 0.1 * smoothstep(0.35, 1.0, uv.y));

  float dither = fract(
    52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))
  );
  color += (dither - 0.5) / 160.0;
  outColor = vec4(color, 1.0);
}
