import { Color, Euler, InstancedMesh, Matrix4, MeshPhysicalMaterial, Quaternion, SRGBColorSpace, Vector3, type Object3D } from "three";
import { fade, TRIP } from "../portrait/beans.ts";
import { roast } from "../portrait/draw.ts";
import { beanGeometry } from "./models.ts";
import { fallingBeans, firstSeen, flight, inTheAir } from "./pour.ts";
import { clamp, FLOOR, MIDDLE, mix, type Point3 } from "./shape.ts";

const REST = 0.27; // the size of a bean in the mug
const SMALL = 9.7; // and in the portrait, on the portrait's own sheet
const LONG = 0.4; // of the bean's shape before it is made smaller

type View = {
  /** From a place on the portrait's sheet to a place in the room. */
  home: (x: number, y: number) => Vector3;
  /** Sizes on the sheet to sizes in the room. */
  scale: number;
  /** The height above the rim the beans aim for. */
  mouth: number;
};

/** The portrait's beans on their way into the mug, and the pile they make there. `room` holds the ones in the air, and `mug` is the part that leans and turns. */
export function createSpill(room: Object3D, mug: Object3D, list: number[]) {
  const beans = fallingBeans(list), kept = firstSeen(beans), geometry = beanGeometry(16, 10);
  const material = new MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35 });
  const place = new Matrix4(), spot = new Vector3(), size = new Vector3(), turn = new Quaternion(), settled = new Quaternion(), angles = new Euler(), tint = new Color();

  const roasted = beans.map(({ luck: [, , c] }) => new Color().setRGB(0.25 + c * 0.09, 0.135 + c * 0.055, 0.075 + c * 0.035, SRGBColorSpace));
  // In the portrait the lower beans are faint. On the dark page, a darker bean looks the same.
  const first = beans.map(({ light, y }) => {
    const [r, g, b] = roast(light) as [number, number, number];
    return new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace).multiplyScalar(0.5 * fade(y));
  });
  const lying = beans.map(({ luck: [a, b, c, d] }) => new Quaternion().setFromEuler(angles.set(-Math.PI / 2 + (c - 0.5) * 1.1 + (d > 0.5 ? Math.PI : 0), (a - 0.5) * 1.1, b * 6.3)));

  const pile = new InstancedMesh(geometry, material, beans.length - kept), air = new InstancedMesh(geometry, material, beans.length);
  for (let i = kept; i < beans.length; i++) {
    pile.setMatrixAt(i - kept, place.compose(spot.set(...beans[i]!.rest), lying[i]!, size.setScalar(REST)));
    pile.setColorAt(i - kept, roasted[i]!);
  }
  air.setColorAt(0, tint); // makes room for the colours
  pile.position.y = FLOOR - MIDDLE;
  pile.receiveShadow = air.receiveShadow = true;
  pile.frustumCulled = air.frustumCulled = false;
  mug.add(pile);
  room.add(air);

  /** `fall` is how much of the portrait has left. `brew` goes from 0 to 1 as the water becomes coffee and hides the beans. */
  return (fall: number, brew: number, { home, scale, mouth }: View) => {
    const { landed, left } = inTheAir(beans, fall);
    pile.count = Math.max(0, landed - kept);
    pile.visible = pile.count > 0 && brew < 1;
    pile.scale.y = 1 - 0.7 * brew; // they sink
    air.count = left - landed;
    air.visible = air.count > 0;
    if (!air.visible) return;

    mug.updateWorldMatrix(true, false);
    for (let i = landed; i < left; i++) {
      const bean = beans[i]!, [a, b, c] = bean.luck, trip = clamp((fall - bean.start) / TRIP), down = clamp((trip - 0.82) / 0.18), grown = clamp(trip * 1.4);
      const rest = spot.set(bean.rest[0], bean.rest[1] + FLOOR - MIDDLE, bean.rest[2]).applyMatrix4(mug.matrixWorld).toArray() as Point3;
      spot.set(...flight(bean, trip, home(bean.x, bean.y).toArray() as Point3, mouth, rest));
      turn.setFromEuler(angles.set(a * 6 + trip * 6, b * 6 + trip * 4, c * 6)).slerp(settled.setFromRotationMatrix(place.extractRotation(mug.matrixWorld)).multiply(lying[i]!), down);
      const small = SMALL * scale / LONG * Math.sqrt(fade(bean.y));
      air.setMatrixAt(i - landed, place.compose(spot, turn, size.setScalar(mix(small, REST, grown * grown * (3 - 2 * grown)))));
      air.setColorAt(i - landed, tint.copy(first[i]!).lerp(roasted[i]!, clamp(trip * 1.5)));
    }
    air.instanceMatrix.needsUpdate = air.instanceColor!.needsUpdate = true;
  };
}
