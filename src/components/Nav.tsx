"use client";

import { useEffect, useRef, useState } from "react";

const links = [
  { id: "about", label: "About" },
  { id: "projects", label: "Work" },
  { id: "jobs", label: "Experience", short: "Jobs" },
  { id: "skills", label: "Skills" },
];

/**
 * On phones a button opens the links, on larger screens they are always there. The browser does the opening, so it also works without scripts.
 * On the home page a light pill slides to the section you are reading.
 */
export function Nav() {
  const [current, setCurrent] = useState<string | null>(null);
  const pill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const names = new Map<Element, string>();
    // A section counts as current while it crosses a line 60% down the screen.
    const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      const id = names.get(target)!;
      setCurrent((now) => (isIntersecting ? id : now === id ? null : now));
    }), { rootMargin: "-60% 0px -40% 0px" });
    for (const id of [...links.map((link) => link.id), "contact"]) {
      const section = document.getElementById(id)?.closest("section");
      if (!section) continue;
      names.set(section, id);
      watcher.observe(section);
    }
    return () => watcher.disconnect();
  }, []);

  // Turning a phone can swap the menu that opens for the one that is always there.
  useEffect(() => {
    const phone = matchMedia("(max-width: 35rem)"); // the same words are in src/app/globals.scss
    const close = () => pill.current?.hidePopover();
    phone.addEventListener("change", close);
    return () => phone.removeEventListener("change", close);
  }, []);

  // The light pill behind the current link. Measured again when the font arrives or the menu changes size.
  useEffect(() => {
    const box = pill.current!;
    const place = () => {
      const link = box.querySelector<HTMLElement>("[aria-current]");
      if (!link) return;
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = link;
      for (const [name, value] of Object.entries({ x, y, w, h })) box.style.setProperty(`--${name}`, `${value}px`);
    };
    place();
    const size = new ResizeObserver(place);
    size.observe(box);
    return () => size.disconnect();
  }, [current]);

  const marked = links.some(({ id }) => id === current);
  return (
    <nav aria-label="Main">
      <div ref={pill} id="menu" popover="auto" className="pill" data-marked={marked || undefined} onClick={() => pill.current!.hidePopover()}>
        {links.map(({ id, label, short }) => (
          <a key={id} href={`/#${id}`} aria-current={current === id || undefined}>
            {short ? <><span className="full">{label}</span><span className="short">{short}</span></> : label}
          </a>
        ))}
      </div>
      <a className="talk" href="/#contact" aria-current={current === "contact" || undefined}>Contact</a>
      <button className="bars" type="button" popoverTarget="menu" aria-label="Menu">
        <svg viewBox="0 0 160 120" aria-hidden="true"><rect width="140" height="20" rx="10" /><rect x="20" y="50" width="140" height="20" rx="10" /><rect y="100" width="140" height="20" rx="10" /></svg>
      </button>
    </nav>
  );
}
