import { site } from "@/content/site";

export function Links() {
  return <div className="links">{site.links.map(({ label, href }) => <a key={label} href={href}>{label}</a>)}</div>;
}
