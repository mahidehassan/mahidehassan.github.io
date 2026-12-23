export type Figure = {
  src: string;
  widths: number[];
  width: number;
  height: number;
  alt: string;
  caption: string;
  narrow?: boolean;
};

export type Section = {
  heading: string;
  body?: string[];
  points?: { title: string; text: string }[];
  figures?: Figure[];
};

export type CaseStudy = {
  slug: string;
  client: string;
  title: string;
  summary: string;
  facts: { label: string; value: string }[];
  hero?: Figure;
  /** The page has a working demo, introduced by this line. */
  demo?: string;
  sections: Section[];
  results: { value: string; label: string }[];
  link?: { label: string; href: string };
};

export const figures = {
  orbitaxHome: {
    src: "orbitax-home", widths: [720, 1440], width: 1440, height: 700,
    alt: "The orbitax.com home page: a dark hero with a network pattern, headline and two buttons.",
    caption: "orbitax.com today, running on Next.js.",
  },
  orbitaxXatbot: {
    src: "orbitax-xatbot", widths: [720, 1440], width: 1440, height: 920,
    alt: "The XatBot product page, with a headline on the left and a preview of the assistant on the right.",
    caption: "The XatBot product page, which I designed and built.",
  },
  posCheckout: {
    src: "pos-checkout", widths: [800, 1600], width: 1600, height: 642,
    alt: "A checkout screen: a cart with quantity and discount in each row, and a choice of salesperson beside the total.",
    caption: "2026 redesign concept: the checkout, with sample data.",
  },
  swisscontact: {
    src: "swisscontact-cover", widths: [760, 1520], width: 1520, height: 835,
    alt: "Cover screen of the South Asia Report 2021 website, with a regional map and five navigation buttons.",
    caption: "The report’s opening screen.",
  },
  payra: {
    src: "payra-dashboard", widths: [760, 1520], width: 1520, height: 720,
    alt: "Payra Port dashboard with tiles for total, approved and pending requisitions and due payments.",
    caption: "The requisition dashboard.",
  },
  nidleCover: {
    src: "nidle-cover", widths: [800, 1600], width: 1600, height: 1200,
    alt: "Two work study screens from the redesign: a list of studies and a line balance chart with operators to time.",
    caption: "2026 redesign concept: the study list and the line balance view.",
  },
  nidleSetup: {
    src: "nidle-setup", widths: [800, 1600], width: 1600, height: 1200,
    alt: "Redesigned screens for starting a study: choosing the unit, line, buyer and garment style.",
    caption: "2026 redesign concept: setting up a study.",
  },
  nidleTiming: {
    src: "nidle-timing", widths: [800, 1600], width: 1600, height: 1200,
    alt: "Redesigned screens for timing an operator, with a stopwatch, cycle chart and a bottleneck warning.",
    caption: "2026 redesign concept: timing an operator and reading the result.",
  },
  nidleOriginal: {
    src: "nidle-original", widths: [386], width: 386, height: 840,
    alt: "The original work study list, with five identical grey cards and a green button to add a study.",
    caption: "My original design of the study list at Intellier.",
    narrow: true,
  },
} satisfies Record<string, Figure>;

export const cases: CaseStudy[] = [
  {
    slug: "orbitax",
    client: "Orbitax",
    title: "Rebuilding a tax company’s website, then making it fast",
    summary:
      "I redesigned orbitax.com and moved it from Angular Universal to WordPress in about 20 working days. Later I helped take it to Next.js.",
    facts: [
      { label: "Role", value: "Design and front end" },
      { label: "When", value: "Feb 2023 - present" },
      { label: "Team", value: "Two people on the WordPress rebuild, four engineers on the Next.js migration" },
      { label: "Tools", value: "Figma, WordPress, Next.js, React, REST APIs, Lighthouse" },
    ],
    hero: figures.orbitaxHome,
    sections: [
      {
        heading: "The starting point",
        body: [
          "Orbitax makes tax software that covers 190+ jurisdictions. Its public site ran on Angular Universal and scored 37 on mobile in Lighthouse.",
          "I owned both the design and the implementation of the replacement. I worked with a senior developer at first, then led a junior developer after the senior left.",
        ],
      },
      {
        heading: "What I designed and built",
        points: [
          { title: "Sections before pages", text: "I defined the component architecture and designed 10+ page templates from custom, reusable sections, without an off-the-shelf theme." },
          { title: "Content that updates itself", text: "Custom REST API integrations feed a 50,000+ item tax news archive, Expert Corner articles and country-specific form listings. They replaced manual publishing." },
          { title: "A page for the AI product", text: "I designed the XatBot product page and built it in Next.js." },
        ],
        figures: [figures.orbitaxXatbot],
      },
      {
        heading: "Moving to Next.js",
        body: [
          "The site went live on Next.js in November 2026. As one of four engineers, I rebuilt pages and components and restructured the front end so it can keep growing.",
          "I still maintain it, adding features and working on technical SEO and performance.",
        ],
      },
    ],
    results: [
      { value: "37 to 87", label: "Mobile Lighthouse score, WordPress rebuild" },
      { value: "76 to 100", label: "Desktop Lighthouse score, WordPress rebuild" },
      { value: "100", label: "Lighthouse accessibility, Next.js site" },
      { value: "Pass", label: "Core Web Vitals on mobile and desktop, Next.js site" },
    ],
    link: { label: "Visit orbitax.com", href: "https://www.orbitax.com" },
  },
  {
    slug: "twelve-clothing-pos",
    client: "Twelve Clothing",
    title: "A checkout redesigned from the shop floor",
    summary:
      "I designed the point-of-sale interface for a Bangladeshi fashion retailer. After rollout I visited outlets, listened to staff and changed the checkout.",
    facts: [
      { label: "Role", value: "UI/UX design" },
      { label: "Company", value: "Intellier Limited" },
      { label: "Client", value: "Twelve Clothing" },
      { label: "Used in", value: "39 outlets across 8 divisions of Bangladesh" },
    ],
    demo:
      "This is a 2026 redesign concept that I built for this site, with sample data. It shows the two changes that came from the store visits.",
    sections: [
      {
        heading: "Who it is for",
        body: [
          "Outlet staff use the checkout all day, often with customers waiting. Salespeople also earn a percentage of what they sell, so every sale has to reach the right person.",
        ],
      },
      {
        heading: "Listening after launch",
        body: [
          "Once the system was in stores, I ran feedback sessions with outlet staff. I asked how they found it, where they struggled and what would make it easier to use in their work.",
        ],
        points: [
          { title: "Credit the sale at checkout", text: "Staff choose the salesperson while completing the sale, so it is attributed for incentive tracking." },
          { title: "Edit in the cart row", text: "Quantity and discount can be changed directly in the cart grid, without leaving it." },
        ],
      },
    ],
    results: [
      { value: "39", label: "Active outlets using the system" },
      { value: "8", label: "Divisions of Bangladesh" },
      { value: "2", label: "Staff-led changes shipped in the product" },
    ],
  },
  {
    slug: "nidle",
    client: "Nidle",
    title: "A mobile app for a smart garment factory",
    summary:
      "I designed the complete mobile app for Nidle, an IoT-based system for running garment factories. In 2026 I returned to one part of it and redesigned it.",
    facts: [
      { label: "Role", value: "UI/UX design, wireframes to final mockups" },
      { label: "Company", value: "Intellier Limited" },
      { label: "Scope", value: "Complete mobile app and selected web screens" },
      { label: "Tools", value: "Figma" },
    ],
    hero: figures.nidleCover,
    sections: [
      {
        heading: "One app for the factory floor",
        body: [
          "On a garment line, production figures, quality problems and machine status matter while they are happening. The app puts them on a phone.",
        ],
        points: [
          { title: "Floor dashboards", text: "Production and efficiency for each line." },
          { title: "Quality inspection", text: "Traffic-light inspection with defect tracking." },
          { title: "Work study", text: "Timing operators to find out what a line can produce." },
          { title: "Device management", text: "Finding and updating devices by QR code." },
        ],
      },
      {
        heading: "Returning to my own work",
        body: [
          "My original study list showed the same five labels on every card. To find a line with a problem, you had to read all of them.",
          "The redesign leads with the answer. Each card shows progress or a small chart against the target, so a slow line stands out.",
        ],
        figures: [figures.nidleOriginal, figures.nidleSetup],
      },
      {
        heading: "Decisions I would defend",
        points: [
          { title: "Never colour alone", text: "Every status also has a number, an icon or a dashed outline, so it still works for people who cannot tell red from green." },
          { title: "Say what is wrong", text: "The result names the bottleneck in words and suggests what to fix first." },
          { title: "One main action", text: "Each screen has a single large button at the bottom, within reach of a thumb." },
        ],
        figures: [figures.nidleTiming],
      },
    ],
    results: [],
  },
];

export const getCase = (slug: string) => cases.find((study) => study.slug === slug);
