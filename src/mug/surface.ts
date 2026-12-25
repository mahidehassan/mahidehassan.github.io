import { Color, MeshPhysicalMaterial, ShaderMaterial, Vector2, type Texture } from "three";
import { COCOA_WIDE } from "./models.ts";
import { FULL, insideAt } from "./shape.ts";

const noise = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float sum = 0.0, amp = 0.5;
    for (int i = 0; i < 4; i++) { sum += amp * noise(p); p = p * 2.03 + 17.0; amp *= 0.5; }
    return sum;
  }
`;

const head = /* glsl */ `
  varying vec2 vTop;
  varying float vShare, vUp;
  uniform vec3 uWater, uTea, uCoffee, uCrema, uMixed, uMilk, uFoam, uCocoaColor;
  uniform vec2 uLand;
  uniform float uBrew, uMix, uWhite, uFoamed, uCocoa, uFace, uRipple, uFlow, uPile;
  uniform sampler2D uLetter;
  ${noise}
  // Distance to the nearest bubble: below zero is inside one.
  float bubbles(vec2 p) {
    vec2 cell = floor(p), f = fract(p);
    float nearest = 1.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
      vec2 o = vec2(x, y);
      vec2 at = o + 0.15 + 0.7 * vec2(hash(cell + o), hash(cell + o + 7.3));
      nearest = min(nearest, length(f - at) - 0.32 * hash(cell + o + 3.1));
    }
    return nearest;
  }
  // Everything that lies in the mug turns with it: the milk, the foam and the letter.
  vec2 turnedBy(vec2 p) { float c = cos(uFace), s = sin(uFace); return vec2(p.x * c + p.y * s, -p.x * s + p.y * c); }
  vec2 turned() { return turnedBy(vTop); }
  // Measured along the foam instead of from above, so the bubbles stay round on the steep side.
  vec2 along(vec2 q) { return q * (1.0 + (uPile - vUp) / max(length(q), 0.2)); }
  float powderAt(vec2 q) {
    vec4 letter = texture2D(uLetter, q / ${COCOA_WIDE.toFixed(2)} + 0.5);
    float lands = letter.g * 4.0 + (hash(floor(q * 150.0)) - 0.5) * 0.12; // grain by grain, not as one soft edge
    return letter.r * smoothstep(lands - 0.02, lands + 0.02, uCocoa);
  }
  float frothy = 0.0, powder = 0.0;
`;

const color = /* glsl */ `
  {
    vec2 q = turned();
    float warp = fbm(q * 3.4 + 2.0) - 0.47, small = fbm(q * 11.0) - 0.47;

    // Coffee: dark in the middle, golden where it meets the wall.
    float crema = smoothstep(0.74, 0.97, vShare + warp * 0.24 + small * 0.1);
    vec3 drink = mix(uCoffee, uCrema, crema * 0.85);
    drink = mix(drink, uMixed * (0.86 + 0.34 * fbm(q * 5.0)), uMix * (0.9 - 0.25 * crema));

    // It starts as clear water, and the beans colour it.
    drink = mix(mix(uWater, uTea, min(1.0, uBrew * 1.6)), drink, uBrew * uBrew);
    diffuseColor.a = mix(0.42, 1.0, uBrew);

    // Milk opens from where it lands. As it becomes foam it spreads to the wall and leaves a brown ring.
    float wide = uWhite * 1.02;
    // The pool starts under the falling milk, then drifts to the middle and turns there.
    vec2 pool = q - turnedBy(uLand) * (1.0 - smoothstep(0.02, 0.2, uWhite));
    float from = mix(length(pool) / ${insideAt(FULL).toFixed(3)}, vShare, uFoamed);
    float uneven = mix(warp * 0.3 + small * 0.02, warp * 0.12 + small * 0.03, uFoamed);
    float white = smoothstep(wide + 0.035, wide - 0.06, from + uneven) * smoothstep(0.0, 0.06, uWhite);
    // Thin streaks of milk follow the swirl around the pool.
    float swirl = atan(pool.y, pool.x) + from * 5.0 + warp * 3.0;
    float ribbon = smoothstep(0.55, 1.0, sin(swirl * 2.0)) * smoothstep(wide + 0.42, wide, from) * smoothstep(0.0, 0.12, uWhite) * (1.0 - uFoamed) * 0.5;
    vec3 top = mix(uMilk, uFoam * (0.95 + 0.09 * fbm(q * 7.0)), uFoamed);
    drink = mix(drink, top, max(white, ribbon));
    // Coffee marbles the foam, in a loose spiral. It is what shows that the foam turns.
    float bend = atan(q.y, q.x) + vShare * 3.2 + warp * 4.0;
    float vein = smoothstep(0.62, 1.0, sin(bend * 2.0)) * smoothstep(0.12, 0.45, vShare) * smoothstep(0.98, 0.7, vShare);
    drink = mix(drink, uMixed, vein * white * uFoamed * (0.3 + 0.5 * fbm(q * 6.0)));

    frothy = white * uFoamed;
    vec2 skin = along(q);
    float fine = smoothstep(0.03, -0.06, bubbles(skin * 46.0)), big = smoothstep(0.02, -0.05, bubbles(skin * 17.0 + 5.0)) * step(0.6, noise(skin * 7.0 + 2.0));
    float edge = smoothstep(0.45, 0.95, vShare);
    drink = mix(drink, uMixed, (fine * 0.16 + big * 0.26) * (0.25 + 0.75 * edge) * frothy);

    powder = powderAt(q);
    drink = mix(drink, uCocoaColor * (0.8 + 0.5 * noise(q * 90.0)), powder * 0.96);
    diffuseColor.rgb = drink;
  }
`;

const rough = /* glsl */ `
  roughnessFactor = mix(mix(roughnessFactor, 0.3, uMix), 0.78, max(frothy, powder));
`;

const bumps = /* glsl */ `
  {
    vec2 q = turned();
    vec2 away = vTop - uLand;
    float d = length(away) + 0.001;
    vec2 tip = away / d * sin(d * 38.0 - uFlow * 60.0) * exp(-d * 4.2) * uRipple * 0.3;
    float e = 0.006;
    vec2 skin = along(q);
    float here = bubbles(skin * 46.0), rough1 = noise(skin * 34.0);
    vec2 froth = vec2(bubbles((skin + vec2(e, 0)) * 46.0) - here, bubbles((skin + vec2(0, e)) * 46.0) - here) * 0.32
      + vec2(noise((skin + vec2(e, 0)) * 34.0) - rough1, noise((skin + vec2(0, e)) * 34.0) - rough1) * 0.5;
    float lie = powderAt(q);
    vec2 pile = vec2(powderAt(q + vec2(e, 0)) - lie, powderAt(q + vec2(0, e)) - lie) * 0.35;
    float c = cos(uFace), s = sin(uFace);
    vec2 local = froth * frothy * (1.0 - powder) - pile;
    tip += vec2(local.x * c - local.y * s, local.x * s + local.y * c);
    normal = normalize(normal + (viewMatrix * vec4(tip.x, 0.0, tip.y, 0.0)).xyz);
  }
`;

/** The top of the drink. One material goes from clear water to black coffee to a finished cappuccino. */
export function drinkMaterial(letter: Texture) {
  const uniforms = {
    uWater: { value: new Color("#34403f") }, uTea: { value: new Color("#471a07") }, uCoffee: { value: new Color("#1d0b04") }, uCrema: { value: new Color("#8a6444") }, uMixed: { value: new Color("#a78a70") },
    uMilk: { value: new Color("#f6ede0") }, uFoam: { value: new Color("#f3e8d8") }, uCocoaColor: { value: new Color("#381c0e") },
    uLand: { value: new Vector2() }, uBrew: { value: 0 }, uMix: { value: 0 }, uWhite: { value: 0 }, uFoamed: { value: 0 }, uCocoa: { value: 0 },
    uFace: { value: 0 }, uRipple: { value: 0 }, uFlow: { value: 0 }, uPile: { value: 0 }, uLetter: { value: letter },
  };
  const material = new MeshPhysicalMaterial({ roughness: 0.1, transparent: true });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float share;\nvarying vec2 vTop;\nvarying float vShare, vUp;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTop = position.xz;\nvShare = share;\nvUp = position.y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${head}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${color}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${rough}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${bumps}`);
  };
  return { material, uniforms };
}

/** Falling water. It has no colour of its own: we only see the lights it catches, and its edges. */
export function waterMaterial() {
  const material = new MeshPhysicalMaterial({ color: "#a9bfc4", metalness: 0.65, roughness: 0.08, transparent: true, depthWrite: false, envMapIntensity: 1.6 });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <normal_fragment_maps>", /* glsl */ `#include <normal_fragment_maps>
      vec3 at = vViewPosition;
      normal = normalize(normal + 0.55 * vec3(sin(at.y * 7.0 + at.x * 26.0) + 0.7 * sin(at.y * 17.0 - at.x * 19.0), 0.8 * sin(at.y * 11.0 + at.x * 33.0), 0.0));`)
      .replace("#include <opaque_fragment>", /* glsl */ `
      float side = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), light = dot(outgoingLight, vec3(0.333));
      outgoingLight += vec3(0.30, 0.36, 0.38) * side * side;
      diffuseColor.a = clamp(0.05 + 0.35 * side * side + 0.95 * smoothstep(0.1, 0.75, light), 0.0, 0.9);
      #include <opaque_fragment>`);
  };
  return material;
}

/** Steam: three soft ribbons that bend as they rise. It only moves when `uRise` does. */
export const steamMaterial = () => new ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uRise: { value: 0 }, uAmount: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: /* glsl */ `
    varying vec2 vUv;
    uniform float uRise, uAmount;
    ${noise}
    void main() {
      vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y);
      float ribbons = 0.0;
      for (int i = 0; i < 3; i++) {
        float k = float(i);
        float bend = (fbm(vec2(p.y * 2.1 - uRise * 1.8, k * 13.0)) - 0.47) * 1.5 * p.y + (fbm(vec2(p.y * 3.0 - uRise * 2.6, k * 5.0 + 3.0)) - 0.47) * 0.22;
        float width = 0.045 + 0.2 * p.y;
        float cut = (p.x - (k - 1.0) * 0.3 - bend) / width;
        ribbons += exp(-cut * cut) * (0.25 + 0.95 * fbm(vec2(p.x * 3.0 + k * 5.0, p.y * 3.4 - uRise * 4.0)));
      }
      float grown = smoothstep(uAmount * 1.25, uAmount * 1.25 - 0.45, vUv.y);
      float fade = smoothstep(0.0, 0.18, vUv.y) * pow(1.0 - vUv.y, 1.3) * smoothstep(1.0, 0.5, abs(p.x)) * grown;
      gl_FragColor = vec4(vec3(0.93, 0.89, 0.85), clamp(ribbons * fade * 0.55, 0.0, 0.6));
    }
  `,
});

/** A round patch of light on the ground that fades out, with a soft shadow in the middle. Drawn over the page. */
export const groundFade = (power: string) => ({
  onBeforeCompile: (shader: { vertexShader: string; fragmentShader: string }) => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSpot;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpot = uv * 2.0 - 1.0;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSpot;")
      .replace("#include <color_fragment>", `#include <color_fragment>\ndiffuseColor.a *= pow(max(0.0, 1.0 - length(vSpot)), ${power});`);
  },
});
