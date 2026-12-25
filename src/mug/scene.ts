import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, CircleGeometry, Color, DirectionalLight, DoubleSide, Euler, Group, HemisphereLight, IcosahedronGeometry,
  InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Quaternion, RingGeometry, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type Material, type Object3D,
} from "three";
import { shown } from "../lib/shown.ts";
import { beanGeometry, bodyGeometry, cocoaTexture, handleGeometry, pourGeometry, topGeometry } from "./models.ts";
import { WIDE } from "../portrait/beans.ts";
import { BEANS, clamp, END, FALL, FLOOR, foamAt, FULL, grains, HEAP, insideAt, levelEdge, MIDDLE, mix, TALL, type Point3 } from "./shape.ts";
import { createSpill } from "./spill.ts";
import { startState, type MugState } from "./state.ts";
import { drinkMaterial, groundFade, steamMaterial, waterMaterial } from "./surface.ts";

const LENS = 22; // a long lens, so the mug keeps its shape at the side of the screen
const STEPS = 96;
const SWEEP = 0.35; // how far the reflections move to each side, in radians

/**
 * The room everything reflects: a big soft window on the left, a warm strip on the right. Made here, so there is no file to load.
 * The mug's walls lean in and we look down at them, so they only ever reflect what is low. `low` adds lights down there for the glaze.
 */
function lightRoom(low = false) {
  const room = new Scene();
  const panel = (color: string, power: number, size: [number, number], at: [number, number, number]) => {
    const mesh = new Mesh(new PlaneGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }));
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  room.add(new Mesh(new BoxGeometry(30, 30, 30), new MeshBasicMaterial({ color: "#15100d", side: BackSide })));
  panel("#fff0df", 9, [6, 8], [-9, 6, 4]);
  panel("#ffc890", 7, [2.2, 9], [10, 3, -4]);
  panel("#fff3e6", 4, [8, 4], [0, 12, 0]);
  panel("#c79a76", 0.5, [12, 6], [3, 1, 13]);
  if (low) {
    // [left, right], [back, front] on a sheet 8 below the mug.
    const sheet = (color: string, power: number, [left, right]: [number, number], [back, front]: [number, number]) => {
      const mesh = new Mesh(new PlaneGeometry(right - left, front - back), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set((left + right) / 2, -8, (back + front) / 2);
      room.add(mesh);
    };
    sheet("#fff0df", 7, [-13, -2.2], [-4.6, -2.7]);
    sheet("#ffb87c", 5, [1.8, 14], [-8.5, -6.4]);
  }
  return room;
}

function free(object: Object3D) {
  const mesh = object as Mesh;
  mesh.geometry?.dispose();
  for (const material of [mesh.material].flat() as (Material | undefined)[]) material?.dispose();
}

/** The portrait's place, in pixels from the corner of the canvas. */
type Sheet = { left: number; top: number; width: number };

const BUSY = 6; // milliseconds of work before the page gets a turn. It is still short on a phone that is several times slower.

/**
 * Builds the scene in small steps, so the page keeps answering while it loads. `draw()` makes one picture from the state.
 * Calls `onChange` when the picture must be drawn again. Throws when the browser has no WebGL. `signal` stops everything.
 */
export async function createScene(canvas: HTMLCanvasElement, signal: AbortSignal, onChange: () => void) {
  const loading = fetch("/portrait/beans.json").then((file) => file.json() as Promise<number[]>).catch(() => undefined);
  await shown();
  signal.throwIfAborted();

  let since = performance.now();
  const pause = async () => {
    await new Promise((done) => setTimeout(done));
    signal.throwIfAborted();
    since = performance.now();
  };
  const rest = () => (performance.now() - since > BUSY ? pause() : undefined);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; // asking for errors makes the page wait
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene(), owned: { dispose(): void }[] = [];
  signal.addEventListener("abort", () => {
    scene.traverse(free);
    for (const thing of owned) thing.dispose();
    renderer.dispose();
  }, { once: true });
  await pause();

  /** Waits until the graphics card has prepared everything it was asked to, without stopping the page. */
  const prepared = async () => {
    do await pause(); while (!renderer.info.programs!.every((program) => (program as unknown as { isReady(): boolean }).isReady()));
  };

  const reflections = async () => {
    const generator = new PMREMGenerator(renderer), rooms = [lightRoom(), lightRoom(true)] as const;
    const reflect = (room: Scene) => {
      const target = generator.fromScene(room, 0.04);
      owned.push(target);
      return target.texture;
    };
    try {
      // A first run that draws nothing. It only asks the graphics card to prepare, which is the slow part.
      const { render } = renderer;
      renderer.render = (room, eye) => { renderer.compile(room, eye); };
      try {
        reflect(rooms[0]);
      } finally {
        renderer.render = render;
      }
      await prepared();
      const all = reflect(rooms[0]);
      await pause();
      return { all, low: reflect(rooms[1]) };
    } finally {
      generator.dispose();
      for (const room of rooms) room.traverse(free);
    }
  };
  const light = await reflections();
  await pause();
  scene.environment = light.all;
  scene.environmentIntensity = 0.55;
  const camera = new PerspectiveCamera(LENS, 1, 1, 60);

  // The zero point of the room is the middle of the mug when it stands on the ground.
  const key = new DirectionalLight("#fff0de", 2.1);
  key.position.set(-4.2, 6.4, 4.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.05;
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 2, far: 16 });
  const edge = new DirectionalLight("#ffb77a", 1.5);
  edge.position.set(5, 2.5, -4);
  scene.add(key, key.target, edge, new HemisphereLight("#fff1e2", "#3a2418", 0.35));
  owned.push(key.shadow);

  const mug = new Group(); // stands where the mug is, and never tilts
  const tilting = new Group();
  // Dark glaze: the colour stays nearly black, and the clear coat on top carries the shine.
  const ceramic = new MeshPhysicalMaterial({ color: "#241c18", roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.07, envMap: light.low });
  for (const geometry of [bodyGeometry(), handleGeometry()]) {
    const mesh = new Mesh(geometry, ceramic);
    mesh.position.y = -MIDDLE;
    mesh.castShadow = mesh.receiveShadow = true;
    tilting.add(mesh);
  }
  mug.add(tilting);
  scene.add(mug);

  // Browsers can drop the graphics memory. Three.js reloads everything except the reflections, so those are made again.
  canvas.addEventListener("webglcontextrestored", () => {
    reflections().then(({ all, low }) => {
      scene.environment = all;
      ceramic.envMap = low;
      onChange();
    }).catch(() => {}); // stopped meanwhile
  }, { signal });

  await pause();
  const letter = cocoaTexture();
  owned.push(letter.texture);
  const { material: drink, uniforms } = drinkMaterial(letter.texture);
  const top = topGeometry(STEPS, 24), surface = new Mesh(top.geometry, drink);
  surface.receiveShadow = true;
  surface.frustumCulled = false;
  mug.add(surface);
  await rest();

  const pour = (side: 1 | -1, size: number, material: MeshPhysicalMaterial) => {
    const { geometry, shape } = pourGeometry(), mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mug.add(mesh);
    return (head: number, tail: number, centre: Point3, high: number, flow: number) => {
      mesh.visible = head > 0 && tail < 1;
      if (mesh.visible) shape([side * 1.35, high, -0.1], [centre[0] + side * 0.05, centre[1] - 0.01, centre[2] + 0.05], head, tail, size, flow);
      return head >= 1 && tail < 1;
    };
  };
  const pourWater = pour(1, 0.6, waterMaterial());
  const pourMilk = pour(-1, 1.2, new MeshPhysicalMaterial({ color: "#f4ebdf", roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2 }));

  const dust = grains(160), powder = new InstancedMesh(new IcosahedronGeometry(0.0085, 0), new MeshStandardMaterial({ color: "#8a5028", roughness: 1 }), dust.length);
  powder.frustumCulled = false;
  mug.add(powder);

  const beans = new InstancedMesh(beanGeometry(), new MeshPhysicalMaterial({ color: "#4a2512", roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35 }), BEANS.length);
  beans.frustumCulled = false;
  scene.add(beans);
  await rest();

  const steam = new Mesh(new PlaneGeometry(1.9, 1.9), steamMaterial());
  steam.renderOrder = 3;
  scene.add(steam);

  const flat = (geometry: CircleGeometry | RingGeometry, material: MeshBasicMaterial | MeshStandardMaterial, up: number) => {
    const mesh = new Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -MIDDLE + up;
    scene.add(mesh);
    return mesh;
  };
  const lit = new MeshStandardMaterial({ color: "#4b3a2e", roughness: 0.95, transparent: true, depthWrite: false, envMapIntensity: 0.4, dithering: true });
  const dark = new MeshBasicMaterial({ color: "#070504", transparent: true, depthWrite: false, dithering: true });
  const wave = new MeshBasicMaterial({ color: "#d9c7b4", transparent: true, depthWrite: false });
  Object.assign(lit, groundFade("1.5"));
  Object.assign(dark, groundFade("0.9"));
  const ground = flat(new CircleGeometry(3.4, 64), lit, 0);
  ground.receiveShadow = true;
  const contact = flat(new CircleGeometry(0.9, 48), dark, 0.004);
  const ring = flat(new RingGeometry(0.985, 1, 96), wave, 0.008);
  [ground, contact, ring].forEach((mesh, i) => { mesh.renderOrder = i - 3; });

  const place = new Matrix4(), spot = new Vector3(), turn = new Quaternion(), size = new Vector3(), across = new Vector3(), upward = new Vector3(), home3 = new Vector3();
  const radians = MathUtils.DEG2RAD;
  let width = 0, height = 0, sharpness = 1, spill: ReturnType<typeof createSpill> | undefined;

  /** `sheet` is where the portrait is on the canvas. `narrow` is the phone layout: the mug stands lower, and the text passes over it. */
  function draw(s: MugState, sheet: Sheet, narrow: boolean) {
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    if (W !== width || H !== height) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75) * sharpness);
      renderer.setSize(W, H, false);
      width = W;
      height = H;
    }

    // Framing. One `unit` of the room is this many pixels at the mug.
    const unit = narrow ? Math.min(H * 0.135, W * 0.3) : Math.min(H * 0.245, W * 0.165);
    const aside = narrow ? Math.min(1, s.sky * 1.6) * 0.62 : 0; // on phones it falls past the portrait, not over it
    const cx = W * (0.5 + s.x + aside), home = H * (narrow ? 0.71 : 0.57);
    const distance = H / (2 * unit * Math.tan((LENS / 2) * radians));
    camera.position.set(0, Math.sin(s.view) * distance, Math.cos(s.view) * distance);
    camera.lookAt(0, 0, 0);
    camera.aspect = W / H;
    camera.near = distance * 0.3;
    camera.far = distance * 2;
    // Slides the picture instead of the camera, so the mug keeps its shape on either side.
    camera.setViewOffset(W, H, W / 2 - cx, H / 2 - home, W, H);

    // The mug
    const pose = { roll: -(s.tilt + s.lean) * radians, nod: (s.toward + s.flip) * radians }, turned = (s.spin + s.lap) * Math.PI * 2;
    const lift = (s.sky * (home / unit + 2.2) + s.hop) / Math.cos(s.view);
    mug.visible = s.sky < 1;
    mug.position.y = lift;
    tilting.rotation.copy(new Euler(pose.nod, -turned, pose.roll, "ZXY"));
    // A round mug looks the same from every side, so the room's light slides across the glaze as it turns.
    ceramic.envMapRotation.y = Math.sin(turned) * SWEEP;
    key.target.position.y = lift * 0.5;
    key.position.y = 6.4 + lift * 0.5;

    // The ground
    const near = 1 - Math.min(1, s.sky * 1.3 + s.hop * 0.8);
    ground.visible = contact.visible = near > 0;
    ground.scale.setScalar(narrow ? 0.8 : 1);
    lit.opacity = 0.9 * near;
    dark.opacity = 0.95 * near ** 2;
    ring.visible = s.ring > 0 && s.ring < 1;
    ring.scale.setScalar(0.75 + s.ring * 1.3);
    wave.opacity = 0.5 * (1 - s.ring) ** 1.5;

    // The portrait pours into the mug
    camera.updateMatrixWorld();
    across.setFromMatrixColumn(camera.matrixWorld, 0);
    upward.setFromMatrixColumn(camera.matrixWorld, 1);
    const brew = clamp((s.level - 0.42) / 0.3), scale = sheet.width / WIDE / unit;
    spill?.(s.fall, brew, {
      scale,
      mouth: TALL - MIDDLE + 0.3,
      home: (x, y) => home3.set(0, 0, 0).addScaledVector(across, (sheet.left - cx) / unit + x * scale).addScaledVector(upward, (home - sheet.top) / unit - y * scale),
    });

    // The drink
    const face = turned - END * Math.PI * 2, pile = HEAP * s.foam ** 2; // it spreads first and piles up after
    const { centre, reach } = levelEdge(s.level, pose, STEPS), high = (home / unit + 0.6) / Math.cos(s.view);
    surface.visible = s.level > FLOOR + 0.01;
    if (surface.visible) {
      surface.position.set(...centre);
      top.level(reach, pile, face);
    }
    const flow = s.level + s.waterTail + s.milkTail;
    const waterLands = pourWater(s.waterHead, s.waterTail, centre, high, flow), milkLands = pourMilk(s.milkHead, s.milkTail, centre, high, flow);
    const u = uniforms;
    u.uLand.value.set(s.milkHead > 0 ? -0.05 : 0.05, 0.05);
    u.uBrew.value = brew;
    u.uMix.value = s.mix;
    u.uWhite.value = s.white;
    u.uFoamed.value = s.foam;
    u.uPile.value = pile;
    u.uCocoa.value = s.cocoa;
    u.uFace.value = face;
    u.uRipple.value = waterLands || milkLands ? 1 : 0;
    u.uFlow.value = flow;

    powder.visible = s.cocoa > 0 && s.cocoa < 4;
    if (powder.visible) {
      const c = Math.cos(face), d = Math.sin(face);
      dust.forEach((grain, i) => {
        const t = (s.cocoa - grain.shake - grain.wait) / FALL, falling = t > 0 && t < 1;
        spot.set(centre[0] + grain.x * c - grain.z * d + grain.drift * 0.5 * (1 - t), mix(high, centre[1] + pile * foamAt(Math.hypot(grain.x, grain.z) / insideAt(s.level), Math.atan2(grain.z, grain.x)), t * t), centre[2] + grain.x * d + grain.z * c);
        powder.setMatrixAt(i, place.compose(spot, turn.identity(), size.setScalar(falling ? grain.size : 0)));
      });
      powder.instanceMatrix.needsUpdate = true;
    }

    // Beans hang in front of us like a picture, so they are placed by their position on the screen.
    beans.visible = s.beans < 1;
    if (beans.visible) {
      BEANS.forEach(([big, angle, wide, phone], i) => {
        const [over, down] = narrow ? phone : wide;
        const x = W * over, y = (down + s.beans * 1.3 * (0.75 + big * 0.35)) * H;
        spot.set(0, 0, 0).addScaledVector(across, (x - cx) / unit).addScaledVector(upward, (home - y) / unit);
        turn.setFromEuler(new Euler(Math.sin(angle * 3) * 0.7 + s.beans * 5, Math.cos(angle * 2) * 0.6 + s.beans * (i % 2 ? 3 : -4), angle + s.beans * (i % 2 ? 4 : -3)));
        beans.setMatrixAt(i, place.compose(spot, turn, size.setScalar(big)));
      });
      beans.instanceMatrix.needsUpdate = true;
    }

    steam.visible = s.steam > 0.01;
    if (steam.visible) {
      steam.quaternion.copy(camera.quaternion);
      steam.position.set(0, FULL - MIDDLE + HEAP + 0.1 + lift, 0).addScaledVector(upward, 0.85);
      steam.material.uniforms.uAmount!.value = s.steam;
      steam.material.uniforms.uRise!.value = s.steam * 1.3 + s.lap;
    }

    renderer.render(scene, camera);
  }

  /** 1 is full sharpness. Less is quicker to draw. */
  function sharpen(share: number) {
    if (share === sharpness) return;
    sharpness = share;
    width = 0; // the next picture sets the new size
  }

  const list = await loading;
  await pause();
  if (list) spill = createSpill(scene, tilting, list);
  await pause();

  // Prepare every part before it is needed. Otherwise the page stops for a moment the first time each one appears.
  // Each part gets a layer of its own, so they can be drawn one at a time. The lights shine on all of them.
  const parts: Object3D[] = [];
  scene.traverse((object) => {
    if ((object as Mesh).isMesh) object.layers.enable(parts.push(object));
    else object.layers.enableAll();
  });
  for (const part of parts) {
    renderer.compile(part, camera, scene);
    await rest();
  }
  await prepared();
  const NOTHING = 31;
  camera.layers.set(NOTHING);
  draw({ ...startState(), sky: 0, beans: 0.5, fall: 0.6, level: 0.6, waterHead: 1, milkHead: 1, white: 0.3, foam: 0.5, cocoa: 0.5, steam: 0.5, ring: 0.5 }, { left: 0, top: 0, width: WIDE }, false);
  for (let layer = 1; layer <= parts.length; layer++) {
    await rest();
    camera.layers.set(layer);
    renderer.render(scene, camera);
  }
  camera.layers.set(0);
  await pause();

  // The cocoa falls near the end of the page, so the mug does not wait for it.
  letter.sprinkle(rest).then(onChange, () => {}); // or stopped meanwhile

  /** False when the portrait's beans could not be loaded. */
  const pours = () => !!spill;

  return { draw, sharpen, pours };
}
