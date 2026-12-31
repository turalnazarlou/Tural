export const VERTEX_SHADER = `#version 300 es
in vec2 aPos;

void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 outColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uSeed;
uniform vec2 uCenter;
uniform float uScale;
uniform float uDensity;
uniform float uTurb;
uniform float uDrift;
uniform float uGrain;
uniform float uMono;
uniform vec2 uPointer;
uniform float uPulse;
uniform vec2 uPulseCenter;
uniform float uEnergy;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm4(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    sum += amp * vnoise(p);
    p = rot * p + 11.7;
    amp *= 0.5;
  }
  return sum / 0.9375;
}

float fbm3(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 3; i++) {
    sum += amp * vnoise(p);
    p = rot * p + 7.3;
    amp *= 0.5;
  }
  return sum / 0.875;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;

  // In monospaced mode the field snaps to a coarse, blocky grid.
  float blockSize = uGrain * 2.4;
  vec2 coarseUv = (floor(gl_FragCoord.xy / blockSize) + 0.5) * blockSize / uRes;
  vec2 suv = mix(uv, coarseUv, uMono);

  vec2 dims = vec2(aspect, 1.0);
  vec2 local = (suv - uCenter) * dims / max(uScale, 0.05);
  vec2 ptr = (uPointer - uCenter) * dims / max(uScale, 0.05);

  float t = uTime * uDrift;

  // The pointer pulls nearby grain toward it, like a small gravity well.
  vec2 toPtr = local - ptr;
  float ptrSq = dot(toPtr, toPtr);
  float pull = exp(-ptrSq * 2.4) * 0.2;
  local -= toPtr * pull;

  // Clicking sends a ripple across the screen from the point that was pressed:
  // a sharp wavefront that pushes grain outward, with a fading wake behind it.
  vec2 pulseVec = (suv - uPulseCenter) * dims;
  float pulseDist = length(pulseVec);
  float pulseRadius = 1.7 * (1.0 - pow(uPulse, 1.6));
  float pulseAmp = pow(uPulse, 1.1);
  float pulseHead = exp(-pow((pulseDist - pulseRadius) * 26.0, 2.0));
  float pulseTail = pulseDist < pulseRadius ? exp(-(pulseRadius - pulseDist) * 7.0) : 0.0;
  float ripple = (pulseHead + pulseTail * 0.4) * pulseAmp;
  local += normalize(pulseVec + vec2(1e-4)) * ripple * 0.075;

  // Slow rotation and breathing keep the shape alive.
  float ang = 0.42 + t * 0.045;
  float ca = cos(ang);
  float sa = sin(ang);
  vec2 p = mat2(ca, -sa, sa, ca) * local;
  float breath = 1.0 + 0.022 * sin(t * 0.42 + uSeed * 1.7);
  p /= breath;

  // Domain warping breaks the disc into something closer to weather.
  vec2 w = vec2(
    fbm3(p * 1.35 + vec2(t * 0.06, 4.7 + uSeed)),
    fbm3(p * 1.35 + vec2(9.2 - t * 0.05, uSeed * 0.7))
  );
  vec2 wp = p + (w - 0.5) * 0.5 * uTurb;

  float r = length(wp);
  float theta = atan(wp.y, wp.x);

  float cloud = fbm4(wp * 2.3 + vec2(t * 0.04, -t * 0.03) + (w - 0.5) * 0.8);
  float detail = fbm3(wp * 4.6 - vec2(t * 0.05, 3.3) + cloud * 1.1);
  float cl = smoothstep(0.24, 0.78, cloud);
  float dt = smoothstep(0.2, 0.82, detail);

  float edge = 0.92 + (w.y - 0.5) * 0.22 * (0.5 + 0.5 * uTurb);
  float body = smoothstep(edge + 0.03, edge - 0.055, r);

  // Marbled strata: concentric folds dragged around by the detail noise.
  float phase = r * 26.0 + theta * 1.6 - t * 0.5 + (detail - 0.5) * 7.0;
  float bands = smoothstep(0.2, 0.95, 0.5 + 0.5 * sin(phase));
  float strata = mix(0.4, 1.0, bands);

  // Radial build-up: soft core, denser ring, torn rim.
  float rr = (r - 0.68) / 0.2;
  float ring = exp(-rr * rr);
  float rim = smoothstep(edge - 0.24, edge - 0.025, r) * body;
  float core = 1.0 - smoothstep(0.0, 0.55, r);

  float interior = 0.2 + 0.42 * cl + 0.1 * dt;
  float dens = body * interior * mix(0.62, 1.0, strata);
  dens += body * ring * (0.16 + 0.3 * cl * strata);
  dens += body * rim * (0.32 + 0.16 * dt);
  dens += body * core * 0.08 * cl;

  // Drifting dust outside the edge.
  float halo = smoothstep(edge + 0.3, edge - 0.02, r) * (1.0 - body);
  dens += halo * (0.025 + 0.085 * cl * dt);
  float dust = smoothstep(edge + 0.58, edge + 0.04, r) * (1.0 - body);
  dens += dust * 0.02 * cl;

  // Pointer glow and click ripple.
  float ptrLocal = length(local - ptr);
  dens += exp(-ptrLocal * ptrLocal * 3.4) * 0.22 * body;
  dens += ripple * 0.32;
  dens = clamp(dens, 0.0, 1.0) * uDensity;

  // Film-grain speckle: dots appear with a probability set by density.
  vec2 cell = floor(gl_FragCoord.xy / (uGrain * mix(1.0, 2.2, uMono)));
  float g1 = hash12(cell + vec2(uSeed * 17.13, uSeed * 3.7));
  float g2 = hash12(floor(cell * 0.5) + vec2(7.31, uSeed * 9.1));
  float threshold = 1.0 - clamp(dens, 0.0, 0.985);
  float speck = smoothstep(threshold, threshold + 0.09, g1);

  float fog = dens * dens * 0.11;
  float alpha = fog + speck * (0.42 + 0.58 * dens) * (0.62 + 0.5 * g2);
  alpha *= smoothstep(0.0, 0.1, dens);
  // The ripple stays legible even on the dimmest pages.
  alpha = clamp(alpha * max(uEnergy, ripple * 0.9), 0.0, 1.0);

  float silver = 0.5 + (g2 - 0.5) * 0.2 + (cl - 0.5) * 0.12;
  vec3 color = vec3(silver);

  outColor = vec4(color * alpha, alpha);
}
`;
