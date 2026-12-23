export const site = {
  url: "https://mahidehassan.github.io",
  name: "Mahide Hassan",
  role: "UI/UX engineer",
  title: "Mahide Hassan, UI/UX engineer",
  description:
    "UI/UX engineer with six years designing and building web and mobile interfaces, from Figma to React and Next.js.",
  email: "mahide.hassan@outlook.com",
  cv: "/Mahide-Hassan-CV.pdf",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/mahidehassan" },
    { label: "GitHub", href: "https://github.com/mahidehassan" },
    { label: "Dribbble", href: "https://dribbble.com/mahidehassan" },
  ],
} as const;

export const experience = [
  {
    company: "Orbitax",
    title: "Creative Engineer (UI/UX and front end)",
    period: "Feb 2023 - present",
    points: [
      "Own the design and front end of orbitax.com, and helped migrate it to Next.js as one of four engineers.",
      "Design and build UI for the company's Angular tax platform, which covers 190+ jurisdictions.",
      "Designed and built a React marketplace with faceted filtering for 177+ tax forms across 50+ jurisdictions.",
      "Built AI-assisted design tooling for the team: custom agents, skills and MCP servers connected to Figma.",
    ],
  },
  {
    company: "Intellier",
    title: "UI/UX Engineer",
    period: "Apr 2022 - Jan 2023",
    points: [
      "Designed a point-of-sale interface used in all 39 active Twelve Clothing outlets, then improved it from staff feedback.",
      "Designed the complete Nidle mobile app, from wireframes to final mockups.",
      "Met clients on site to turn goals and change requests into finished designs.",
    ],
  },
  {
    company: "Intellier",
    title: "Junior UI/UX Engineer",
    period: "Oct 2020 - Mar 2022",
    points: [
      "Designed enterprise ERP screens, and built reusable Figma templates and components.",
      "Designed and developed the company website, intellier.com.",
    ],
  },
] as const;

/** What an employer may need, and where I did it. Every claim here is also in the CV. */
export const needs: { name: string; proof: string; tools: string; link?: { label: string; href: string } }[] = [
  {
    name: "Product design",
    proof: "I designed the complete Nidle mobile app, from first wireframes to final mockups.",
    tools: "User flows, wireframes, prototypes, interaction design, Figma",
    link: { label: "See Nidle", href: "/work/nidle/" },
  },
  {
    name: "User research",
    proof: "I ran feedback sessions with shop staff, then changed the checkout they use in 39 outlets.",
    tools: "Client interviews, requirement gathering, in-store feedback sessions",
    link: { label: "See the checkout", href: "/work/twelve-clothing-pos/" },
  },
  {
    name: "Front end",
    proof: "I designed and built a React marketplace that filters 177+ tax forms across 50+ jurisdictions.",
    tools: "TypeScript, React, Next.js, Angular, SCSS, Tailwind CSS, REST APIs",
    link: { label: "See Orbitax", href: "/work/orbitax/" },
  },
  {
    name: "Design systems",
    proof: "I set the component architecture for orbitax.com and designed 10+ page templates from reusable sections.",
    tools: "Component architecture, reusable UI libraries, pattern documentation, developer handoff",
    link: { label: "See Orbitax", href: "/work/orbitax/" },
  },
  {
    name: "Accessibility",
    proof: "The current orbitax.com scores 100 for accessibility in Lighthouse and passes Core Web Vitals.",
    tools: "WCAG, Lighthouse, Core Web Vitals, design and code review",
    link: { label: "See Orbitax", href: "/work/orbitax/" },
  },
  {
    name: "AI workflows",
    proof: "I built custom agents, skills and MCP servers that connect to Figma, to speed up my team's design work.",
    tools: "MCP servers, custom agents, Figma-to-code workflows",
  },
];
