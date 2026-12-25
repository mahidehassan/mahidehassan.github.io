import { FLOOR } from "./shape.ts";

/** Every value the scroll can change. `journey.ts` animates them and `scene.ts` draws them. */
export const startState = () => ({
  // The fall
  sky: 1, // 1 is above the screen, 0 is on the ground
  flip: -330, // tumbling, in degrees
  hop: 0,
  ring: 0, // the wave on the ground when it lands
  beans: 0, // 0 is around the greeting, 1 is gone
  fall: 0, // how much of the bean portrait has left for the mug
  // Where the mug is and how it stands
  view: 0.47, // how far the camera looks down, in radians
  x: 0, // sideways, as a share of the screen width
  lean: 0, // degrees, while it drifts
  tilt: 0, // degrees, towards the pour
  toward: 0, // degrees, towards us
  spin: 0, // full turns
  lap: 0, // the last full turn, before the finish
  // What is inside
  level: FLOOR,
  waterHead: 0, waterTail: 0, // the front and the end of the falling water
  milkHead: 0, milkTail: 0,
  mix: 0, // coffee to milky coffee
  white: 0, // how far the milk or foam covers the top
  foam: 0,
  cocoa: 0, // 0 to 4, one for each shake
  steam: 0,
});

export type MugState = ReturnType<typeof startState>;
