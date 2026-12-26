import { chooseMotion, watchMotion, type Motion } from "@/lib/motion";

const THANKS = 4000; // milliseconds before the invitation closes after a yes

// Both wait in the page in a <template>, where nobody sees or hears them, and are put behind it when they are needed.

/** For devices that ask for less motion: one friendly invitation at the top of the page. It scrolls away with the page, and a no is remembered. */
export function motionInvite() {
  const template = document.querySelector<HTMLTemplateElement>("#motion-invite"), invite = template?.content.firstElementChild;
  const text = invite?.querySelector("p"), button = invite?.querySelector(".switch"), close = invite?.querySelector(".close");
  if (!template || !invite || !text || !button || !close) return;
  let motion: Motion, thanks = false, timer = 0;

  const show = () => {
    const on = motion === "on";
    if (motion !== "ask" && !(on && thanks)) {
      invite.remove();
      return;
    }
    if (on && button.getAttribute("aria-checked") !== "true") text.replaceChildren(Object.assign(document.createElement("strong"), { textContent: "Motion is on. Enjoy!" }));
    button.setAttribute("aria-checked", String(on));
    if (!invite.isConnected) template.after(invite);
  };
  const thank = (yes: boolean) => {
    thanks = yes;
    clearTimeout(timer);
    if (yes) timer = window.setTimeout(() => { thanks = false; show(); }, THANKS);
  };
  button.addEventListener("click", () => {
    const on = motion === "on";
    thank(!on);
    chooseMotion(on ? "off" : "on", button);
  });
  close.addEventListener("click", () => {
    thank(false);
    if (motion === "on") show();
    else chooseMotion("off", close);
  });
  watchMotion((now) => { motion = now; show(); });
}

/** The same choice at the end of the page, so a visitor can always change it. Other visitors do not see it. */
export function motionSwitch() {
  const template = document.querySelector<HTMLTemplateElement>("#motion-switch"), button = template?.content.firstElementChild;
  if (!template || !button) return;
  button.addEventListener("click", () => chooseMotion(button.getAttribute("aria-checked") === "true" ? "off" : "on", button));
  watchMotion((motion) => {
    button.setAttribute("aria-checked", String(motion === "on"));
    if (motion === "free") button.remove();
    else if (!button.isConnected) template.after(button);
  });
}
