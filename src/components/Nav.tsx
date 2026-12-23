"use client";

import { useEffect, useState } from "react";

const links = [
  { id: "about", label: "About" },
  { id: "projects", label: "Work" },
  { id: "jobs", label: "Experience", wide: true },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

/** On the home page it also marks the section you are reading. */
export function Nav() {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const names = new Map<Element, string>();
    // A section counts as current while it crosses a line 60% down the screen.
    const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      const id = names.get(target)!;
      setCurrent((now) => (isIntersecting ? id : now === id ? null : now));
    }), { rootMargin: "-60% 0px -40% 0px" });
    for (const { id } of links) {
      const section = document.getElementById(id)?.closest("section");
      if (!section) continue;
      names.set(section, id);
      watcher.observe(section);
    }
    return () => watcher.disconnect();
  }, []);

  return (
    <nav aria-label="Main">
      {links.map(({ id, label, wide }) => (
        <a key={id} className={wide ? "full" : undefined} href={`/#${id}`} aria-current={current === id || undefined}>{label}</a>
      ))}
    </nav>
  );
}
