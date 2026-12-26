import { site } from "@/content/site";

const labels = { ready: "Copy address", copied: "Copied", failed: "Select it to copy" };

/** The button that copies the email address. It says how that went, and is ready again after a moment. */
export function copyButton() {
  const label = document.querySelector(".button > [aria-live]"), button = label?.closest("button");
  const copy = button?.querySelector("svg"), check = button?.querySelector("template")?.content.querySelector("svg");
  if (!label || !button || !copy || !check) return;
  let state: keyof typeof labels = "ready", timer = 0;

  const show = (next: typeof state) => {
    if (next === state) return; // a second press does not make "Copied" stay longer
    state = next;
    label.textContent = labels[state];
    button.querySelector("svg")?.replaceWith(state === "copied" ? check : copy); // whichever is in the button now
    clearTimeout(timer);
    if (state !== "ready") timer = window.setTimeout(() => show("ready"), 2500);
  };
  button.addEventListener("click", () => {
    navigator.clipboard.writeText(site.email).then(() => show("copied"), () => show("failed"));
  });
}
