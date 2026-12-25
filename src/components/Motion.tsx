"use client";

import { useEffect, useState } from "react";
import { chooseMotion, useMotion } from "@/lib/motion";

const THANKS = 4000; // milliseconds before the invitation closes after a yes

/** For devices that ask for less motion: one friendly invitation at the top of the page. It scrolls away with the page, and a no is remembered. */
export function MotionInvite() {
  const motion = useMotion(), [thanks, setThanks] = useState(false);
  useEffect(() => {
    if (!thanks) return;
    const timer = setTimeout(() => setThanks(false), THANKS);
    return () => clearTimeout(timer);
  }, [thanks]);

  const on = motion === "on";
  if (motion !== "ask" && !(on && thanks)) return null;
  return (
    <aside className="invite" aria-label="Motion">
      <p aria-live="polite">{on ? <strong>Motion is on. Enjoy!</strong> : <><strong>Fancy watching this cappuccino being made?</strong> <span>Switch on motion and scroll.</span></>}</p>
      <button type="button" role="switch" aria-checked={on} aria-label="Motion" className="switch" onClick={(event) => {
        setThanks(!on);
        chooseMotion(on ? "off" : "on", event.currentTarget);
      }} />
      <button type="button" className="close" aria-label="No thanks" onClick={(event) => {
        setThanks(false);
        if (!on) chooseMotion("off", event.currentTarget);
      }}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg></button>
    </aside>
  );
}

/** The same choice at the end of the page, so a visitor can always change it. Other visitors do not see it. */
export function MotionSwitch() {
  const motion = useMotion(), on = motion === "on";
  if (!motion || motion === "free") return null;
  return <button type="button" role="switch" aria-checked={on} className="motion" onClick={(event) => chooseMotion(on ? "off" : "on", event.currentTarget)}>Motion<span className="switch" /></button>;
}
