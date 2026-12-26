import { cases } from "@/content/cases";
import { site } from "@/content/site";

export function GET() {
  const pages = ["/", ...cases.map(({ slug }) => `/work/${slug}/`)].map((path) => `<url>\n<loc>${site.url}${path}</loc>\n</url>\n`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.join("")}</urlset>\n`);
}
