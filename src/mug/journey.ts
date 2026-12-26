import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { poured } from "../portrait/poured.ts";
import { watchPace } from "./pace.ts";
import { createScene } from "./scene.ts";
import { COFFEE, END, FULL } from "./shape.ts";
import { startState } from "./state.ts";

gsap.registerPlugin(ScrollTrigger);

type Numbers = Partial<Record<keyof ReturnType<typeof startState>, number>>;
type Trigger = ScrollTrigger.Vars;

const PHONE = "(max-width: 35rem), (max-width: 48rem) and (max-aspect-ratio: 4/3)"; // the same words are in src/styles/home.scss

/**
 * The scroll journey. It expects the page sections it moves past (.portrait, #coffee, #work, #experience, #skills, #contact),
 * and a `data-mug` on each part that says where the mug should stand.
 * Without `moving` nothing follows the scroll: it draws the finished cappuccino once.
 * It is done when the mug can be seen. Throws when the browser has no WebGL. `signal` stops everything.
 */
export async function startJourney(canvas: HTMLCanvasElement, signal: AbortSignal, moving: boolean) {
  const portrait = document.querySelector(".portrait")!, header = document.querySelector(".header")!;
  const mug = startState();
  let changed = true, phone = false;
  const redraw = () => { changed = true; };

  let scene: Awaited<ReturnType<typeof createScene>> | undefined;
  // One picture at most per screen refresh, and only when something moved. GSAP stops this in hidden tabs.
  const pace = watchPace();
  let last = 0;
  const paint = () => {
    if (!changed || !scene) {
      last = 0;
      return;
    }
    changed = false;
    const now = performance.now();
    if (last) scene.sharpen(pace(now - last));
    last = now;
    const sheet = portrait.getBoundingClientRect(), from = canvas.getBoundingClientRect();
    scene.draw(mug, { left: sheet.left - from.left, top: sheet.top - from.top, width: sheet.width }, phone, header.clientHeight);
    if (scene.pours()) poured.share = mug.fall;
  };
  gsap.ticker.add(paint);
  const size = new ResizeObserver(redraw);
  size.observe(canvas);
  document.fonts.ready.then(() => ScrollTrigger.refresh()); // the text may take more or less room in its own font

  // Built again whenever the layout changes, for example when a phone is turned or a window is widened.
  const media = gsap.matchMedia();
  media.add({ narrow: PHONE, any: "all" }, (context) => {
    phone = context.conditions!.narrow!;
    Object.assign(mug, startState());

    // The recipe. Each whole number is one step. Everything in it falls from the sky.
    // 0: the mug tumbles down, lands, hops once and settles.
    const make = gsap.timeline({ paused: true, defaults: { ease: "none" }, onUpdate: redraw });
    make.to(mug, { sky: 0, duration: 0.5, ease: "power1.in" }, 0.16)
      .to(mug, { flip: 0, duration: 0.5 }, 0.16)
      .fromTo(mug, { tilt: -34 }, { tilt: 7, duration: 0.5, immediateRender: false }, 0.16)
      .to(mug, { ring: 1, duration: 0.3, ease: "power1.out" }, 0.66)
      .to(mug, { hop: 0.24, tilt: -4, duration: 0.1, ease: "power2.out" }, 0.66)
      .to(mug, { hop: 0, tilt: 2, duration: 0.1, ease: "power2.in" }, 0.76)
      .to(mug, { tilt: 0, duration: 0.1, ease: "power1.inOut" }, 0.86);

    // 1 and 2: the mug leans a little towards the drink, then straightens as it fills.
    // `view` looks further down into the mug, so the beans and a small coffee can still be seen at the bottom.
    const pour = (at: number, head: keyof Numbers, tail: keyof Numbers, level: number, lean: number, view: number) => make
      .to(mug, { tilt: lean, toward: 8, view, duration: 0.24, ease: "power2.inOut" }, at)
      .to(mug, { [head]: 1, duration: 0.14, ease: "power1.in" }, at + 0.16)
      .to(mug, { level, duration: 0.5 }, at + 0.3)
      .to(mug, { tilt: lean * 0.65, toward: 5, duration: 0.5 }, at + 0.3)
      .to(mug, { [tail]: 1, duration: 0.12, ease: "power1.in" }, at + 0.8)
      .to(mug, { tilt: 0, toward: 0, duration: 0.16, ease: "power2.inOut" }, at + 0.84);
    // A cappuccino: about one part coffee to two and a half parts milk and foam.
    pour(1, "waterHead", "waterTail", COFFEE, 12, 0.85);
    pour(2, "milkHead", "milkTail", 1.38, -12, 0.7);
    make.to(mug, { mix: 1, duration: 0.3 }, 2.3).to(mug, { white: 0.2, duration: 0.5 }, 2.32);

    // 3: the milk opens slowly while the projects go by.
    make.to(mug, { white: 0.48, duration: 1 }, 3);

    // 4: the foam builds up over the whole list of jobs. It covers the top first, then rises past the rim and piles up.
    make.to(mug, { view: 0.8, duration: 0.3, ease: "power2.inOut" }, 4)
      .to(mug, { white: 0.97, duration: 0.6, ease: "sine.inOut" }, 4)
      .to(mug, { foam: 1, level: FULL, duration: 1, ease: "sine.inOut" }, 4);

    // 5: four shakes of cocoa. Each one brings a skill and one more line of the letter.
    make.to(mug, { view: 1, duration: 0.2, ease: "power2.inOut" }, 5).to(mug, { cocoa: 4, duration: 0.84 }, 5.12);
    gsap.utils.toArray<HTMLElement>(".skill").forEach((skill, i) => make.fromTo(skill, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.1 }, 5.14 + i * 0.21));

    // 6: only the mug is left, hot and ready.
    make.to(mug, { view: 0.78, duration: 0.5, ease: "power2.inOut" }, 6).to(mug, { steam: 1, duration: 0.9 }, 6);

    // The portrait pours into the mug. The first beans get there just after it has landed.
    const spill = gsap.timeline({ paused: true, defaults: { ease: "none" }, onUpdate: redraw }).to(mug, { fall: 1, duration: 1 });

    // The walk: the mug drifts away from the text you are reading, leaning a touch as it goes.
    // For each pour it moves well to the side the drink comes from, so the drink falls in from that corner.
    const spots: Record<string, [number, number]> = phone
      ? { left: [-0.1, -3], centre: [0, 0], right: [0.1, 3], finish: [0.12, 0], coffee: [0.16, 0], milk: [-0.16, 0] }
      : { left: [-0.038, -4], centre: [0, 0], right: [0.038, 4], finish: [0.2, 0], coffee: [0.2, 0], milk: [-0.18, 0] };
    const stops = gsap.utils.toArray<HTMLElement>("[data-mug]");
    const walk = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut", duration: 1 }, onUpdate: redraw });
    stops.forEach((stop, i) => {
      const [x, lean] = spots[stop.dataset.mug!]!;
      walk.to(mug, { x, lean }, i);
    });

    if (!moving) {
      make.progress(1);
      walk.progress(1);
      Object.assign(mug, { spin: END, fall: 1 });
      redraw();
      return;
    }

    // Scrolling through each trigger plays one step of its timeline, forwards or backwards.
    const drive = (timeline: gsap.core.Timeline, triggers: Trigger[]) => {
      const done = triggers.map(() => 0);
      const update = (i: number) => (self: ScrollTrigger) => {
        done[i] = self.progress;
        gsap.to(timeline, { time: done.reduce((sum, part) => sum + part, 0), duration: 0.6, ease: "power2.out", overwrite: true });
      };
      triggers.forEach((trigger, i) => ScrollTrigger.create({ ...trigger, onUpdate: update(i), onRefresh: update(i) }));
    };

    const beat = phone ? { start: "top 45%", end: "bottom 65%" } : { start: "top 20%", end: "bottom 112%" };
    drive(make, [
      { start: () => innerHeight * (phone ? 0.04 : 0.02), end: () => innerHeight * (phone ? 0.34 : 0.38) }, // nothing moves until you scroll. The mug lands while the portrait can still be seen
      { trigger: "#coffee .beat", ...beat },
      { trigger: "#work .beat", ...beat },
      { trigger: "#projects", start: "top bottom", end: "bottom bottom" },
      { trigger: "#experience", start: "top 60%", end: "bottom 45%" }, // done before the cocoa falls
      { trigger: "#skills", start: "top 35%", end: "bottom 112%" },
      { trigger: "#contact", start: "top 60%", end: "bottom bottom" },
    ]);
    drive(spill, [{ start: () => innerHeight * (phone ? 0.14 : 0.02), end: () => innerHeight * (phone ? 0.78 : 0.95) }]);
    const moves: Record<string, [number, number]> = { centre: [95, 45], finish: [80, 48], coffee: [65, 22], milk: [65, 22] };
    drive(walk, stops.map((trigger, i) => {
      if (phone) return { trigger, start: "top 90%", end: "top 50%" };
      // After a pour the mug is far to one side, so it leaves early to make room for the text.
      const [from, to] = moves[trigger.dataset.mug!] ?? (stops[i - 1]?.matches(".beat") ? [112, 72] : [95, 55]);
      return { trigger, start: `top ${from}%`, end: `top ${to}%` };
    }));
    if (phone) {
      // The greeting fades to make room for the mug. Screen readers still find it, and its buttons stop working only once they are hard to see.
      const greeting = ".hero h1, .hero p, .hero .actions";
      gsap.timeline({ defaults: { ease: "none", duration: 1 }, scrollTrigger: { start: () => innerHeight * 0.02, end: () => innerHeight * 0.18, scrub: true } })
        .fromTo(greeting, { opacity: 1 }, { opacity: 0 })
        .set(greeting, { pointerEvents: "none" }, 0.5);
      // The first heading waits until the beans are in the mug.
      gsap.fromTo("#coffee .beat h2", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { start: () => innerHeight * 0.6, end: () => innerHeight * 0.76, scrub: true } });
      // This one waits until it is above the mug, so it is never read through the white milk.
      gsap.fromTo("#experience .beat h2", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: "#experience .beat", start: "top 54%", end: "top 40%", scrub: true } });
    }
    // This heading fades in once it is above the mug, so it is never read through the foam.
    gsap.fromTo(".around h2", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: "#skills", start: "top 24%", end: "top 10%", scrub: true } });
    // It never stops turning: about one slow turn for each part of the page.
    // The letter is upright when the last cocoa lands, then the mug makes one last lap to the finish.
    gsap.fromTo(mug, { spin: END - 5 }, { spin: END, ease: "none", onUpdate: redraw, scrollTrigger: { trigger: "#skills", start: 0, end: "bottom 112%", scrub: 0.6 } });
    gsap.fromTo(mug, { lap: 0 }, { lap: 1, ease: "sine.inOut", onUpdate: redraw, scrollTrigger: { trigger: "#skills", start: "bottom 112%", endTrigger: ".journey", end: "bottom bottom", scrub: 0.6 } });

    redraw();
    return () => gsap.killTweensOf([make, spill, walk]);
  });

  signal.addEventListener("abort", () => {
    media.revert();
    gsap.ticker.remove(paint);
    size.disconnect();
    delete poured.share;
  }, { once: true });

  scene = await createScene(canvas, signal, redraw);
  redraw();
}
