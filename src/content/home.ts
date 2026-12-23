import { figures, type Figure } from "./cases";

type Card = { title: string; role: string; figure: Figure; text?: string; note?: string; link?: { label: string; href: string } };

const concept = "Picture: my 2026 redesign concept";

export const work: Card[] = [
  {
    title: "Orbitax website",
    role: "Web design and front end",
    figure: figures.orbitaxHome,
    text: "I redesigned a tax software company’s website and built it. Its mobile Lighthouse score went from 37 to 87.",
    link: { label: "Read the Orbitax story", href: "/work/orbitax/" },
  },
  {
    title: "Twelve Clothing checkout",
    role: "UI/UX design",
    figure: figures.posCheckout,
    text: "I designed the checkout for a fashion retailer’s 39 shops, then changed it after talking to the staff.",
    note: concept,
    link: { label: "Read the checkout story", href: "/work/twelve-clothing-pos/" },
  },
  {
    title: "Nidle factory app",
    role: "Mobile app design",
    figure: figures.nidleCover,
    text: "I designed the complete mobile app for a smart garment factory, from wireframes to final screens.",
    note: concept,
    link: { label: "Read the Nidle story", href: "/work/nidle/" },
  },
  { title: "Swisscontact", role: "Report website design", figure: figures.swisscontact },
  { title: "Payra Port", role: "Management system design", figure: figures.payra },
];

/** Every fact here is also in the CV. */
export const history = [
  {
    place: "Orbitax",
    title: "Creative Engineer (UI/UX and front end)",
    when: "Feb 2023 - now",
    text: "Own the design and front end of orbitax.com, and helped migrate it to Next.js as one of four engineers.",
  },
  {
    place: "Intellier",
    title: "UI/UX Engineer",
    when: "Apr 2022 - Jan 2023",
    text: "Designed a point-of-sale interface used in all 39 active Twelve Clothing outlets, then improved it from staff feedback.",
  },
  {
    place: "Intellier",
    title: "Junior UI/UX Engineer",
    when: "Oct 2020 - Mar 2022",
    text: "Designed enterprise ERP screens, and built reusable Figma templates and components.",
  },
  { place: "Southeast University", title: "B.Sc. in Computer Science and Engineering", when: "2015 - 2020" },
];

/** One for each shake of cocoa, so there are always four. */
export const skills = [
  { name: "Design", text: "User flows, wireframes, prototypes and design systems in Figma" },
  { name: "Research", text: "Client interviews and feedback sessions with the people who use it" },
  { name: "Front end", text: "TypeScript, React, Next.js, Angular, SCSS and Tailwind CSS" },
  { name: "AI tools", text: "Custom agents and MCP servers that connect to Figma" },
];
