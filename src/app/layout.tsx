import type { Metadata, Viewport } from "next";
import { Figtree, Marcellus } from "next/font/google";
import { Glide } from "@/components/Glide";
import { site } from "@/content/site";
import "./globals.scss";

// Both fonts are downloaded at build time and served from this site.
const text = Figtree({ subsets: ["latin"], display: "swap", variable: "--font" });
const headings = Marcellus({ subsets: ["latin"], weight: "400", display: "swap", variable: "--heading" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [site.preview],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#141312" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: "UI/UX Engineer",
  url: site.url,
  email: `mailto:${site.email}`,
  worksFor: { "@type": "Organization", name: "Orbitax", url: "https://www.orbitax.com" },
  sameAs: site.links.map((link) => link.href),
};

// The page starts still, so it also reads well without scripts. This runs before the first picture, so nothing jumps.
// It stays still on devices that ask for less motion, until the visitor switches motion on. The same words are in src/lib/motion.ts.
const allowMotion = `{
  let choice;
  try { choice = localStorage.motion } catch {}
  const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches ? "free" : choice === "on" || choice === "off" ? choice : "ask";
  document.body.dataset.motion = motion;
  if (motion === "free" || motion === "on") document.body.classList.remove("still");
}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${headings.variable}`} data-scroll-behavior="smooth">
      <body className="still" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: allowMotion }} />
        <Glide />
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
