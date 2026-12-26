/** On the home page a light pill slides to the section you are reading. */
export function nav() {
  const pill = document.getElementById("menu");
  if (!pill) return;
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".header nav a")], sections = new Map<Element, HTMLAnchorElement>();
  let current: HTMLAnchorElement | undefined;

  // The light pill behind the current link. Measured again when the font arrives or the menu changes size.
  const place = () => {
    if (!current || !pill.contains(current)) return;
    const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = current;
    for (const [name, value] of Object.entries({ x, y, w, h })) pill.style.setProperty(`--${name}`, `${value}px`);
  };
  new ResizeObserver(place).observe(pill);

  // A section counts as current while it crosses a line 60% down the screen.
  const watcher = new IntersectionObserver((entries) => {
    const before = current;
    for (const { target, isIntersecting } of entries) {
      const link = sections.get(target);
      if (isIntersecting) current = link;
      else if (current === link) current = undefined;
    }
    if (current === before) return;
    before?.removeAttribute("aria-current");
    current?.setAttribute("aria-current", "true");
    if (current && pill.contains(current)) pill.dataset.marked = "true";
    else delete pill.dataset.marked;
    place();
  }, { rootMargin: "-60% 0px -40% 0px" });
  for (const link of links) {
    const section = document.getElementById(link.hash.slice(1))?.closest("section");
    if (!section) continue;
    sections.set(section, link);
    watcher.observe(section);
  }

  const close = () => pill.hidePopover();
  pill.addEventListener("click", close);
  // Turning a phone can swap the menu that opens for the one that is always there.
  matchMedia("(max-width: 35rem)").addEventListener("change", close); // the same words are in src/styles/globals.scss
}
