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
  /** A picture in the text column, instead of across the page. */
  aside?: Figure;
  figures?: Figure[];
  /** Two pictures of the same size, to compare them. */
  compare?: boolean;
};

export type CaseStudy = {
  slug: string;
  client: string;
  title: string;
  summary: string;
  /** Says which pictures are real work and which are a later concept. */
  note?: string;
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
    caption: "The XatBot product page. I developed the design in Claude Design, then built it in Next.js.",
  },
  posCheckout: {
    src: "pos-checkout", widths: [800, 1600], width: 1600, height: 642,
    alt: "A checkout screen: a cart with quantity and discount in each row, and a choice of salesperson beside the total.",
    caption: "2026 redesign concept: the checkout, with sample data.",
  },
  posOriginal: {
    src: "pos-original", widths: [1000], width: 1000, height: 508,
    alt: "The original checkout: an orange menu on the left, a cart table with quantity and discount boxes in each row, and payment details on the right.",
    caption: "The checkout used in stores, which I designed in Adobe XD. Staff choose the salesperson on the payment screen, not shown here.",
  },
  swisscontact: {
    src: "swisscontact-cover", widths: [760, 1520], width: 1520, height: 835,
    alt: "Cover screen of the South Asia Report 2021 website, with a regional map and five navigation buttons.",
    caption: "The report’s opening screen.",
  },
  payraPanel: {
    src: "payra-panel", widths: [492, 984], width: 984, height: 360,
    alt: "A blue panel from the approval screen: 60 tonnes requested, and a bar showing that it fits in the ship’s tank with 12 tonnes to spare.",
    caption: "2026 redesign concept, with sample data: the request at a glance.",
  },
  payraApproval: {
    src: "payra-approval", widths: [800, 1600], width: 1600, height: 1200,
    alt: "Redesigned approval screen: 60 tonnes requested, the ship’s tank after supply, the approval history and a form to approve or reject.",
    caption: "Approving a water request. 2026 concept; “Waterport” is a made-up name.",
  },
  payraOriginal: {
    src: "payra-original", widths: [1240], width: 1240, height: 578,
    alt: "The original request list: a dark table header, two rows with approve and reject buttons, and a menu on the left.",
    caption: "Original, designed at Intellier. The dates are sample data, and personal details are blurred.",
  },
  payraRequests: {
    src: "payra-requests", widths: [732, 1464], width: 1464, height: 682,
    alt: "The redesigned request list, with a status in words on every row and a review button on the two that are pending.",
    caption: "2026 concept, with sample data: every request and its status in one list.",
  },
  nidleCover: {
    src: "nidle-cover", widths: [800, 1600], width: 1600, height: 1200,
    alt: "Two work study screens from the redesign: a list of studies and a line balance chart with operators to time.",
    caption: "The study list and the line balance. 2026 concept; “nidole” is a made-up name.",
  },
  nidleSetup: {
    src: "nidle-setup", widths: [800, 1600], width: 1600, height: 1200,
    alt: "Redesigned screens for starting a study: choosing the unit, line, buyer and garment style.",
    caption: "Setting up a study. 2026 concept; “nidole” is a made-up name.",
  },
  nidleTiming: {
    src: "nidle-timing", widths: [800, 1600], width: 1600, height: 1200,
    alt: "Redesigned screens for timing an operator, with a stopwatch, cycle chart and a bottleneck warning.",
    caption: "Timing an operator and reading the result. 2026 concept; “nidole” is a made-up name.",
  },
  nidleOriginal: {
    src: "nidle-original", widths: [386], width: 386, height: 840,
    alt: "The original work study list, with five identical grey cards and a green button to add a study.",
    caption: "Original study list, designed at Intellier.",
    narrow: true,
  },
} satisfies Record<string, Figure>;

export const cases: CaseStudy[] = [
  {
    slug: "orbitax",
    client: "Orbitax",
    title: "Rebuilding a tax company’s website, then making it fast",
    summary:
      "I redesigned every page of orbitax.com and moved it from Angular Universal to WordPress, so marketing could publish without a developer. Later I helped move it to Next.js.",
    facts: [
      { label: "Role", value: "Design and front end" },
      { label: "When", value: "Feb 2023 - present" },
      { label: "Team", value: "Two people on the WordPress rebuild, four engineers on the Next.js migration" },
      { label: "Tools", value: "Figma, Claude Design, WordPress, Next.js, React, REST APIs, Lighthouse" },
    ],
    hero: figures.orbitaxHome,
    sections: [
      {
        heading: "The starting point",
        body: [
          "Orbitax makes tax software that covers 190+ jurisdictions. When I joined, its public site ran on Angular Universal and was hard to maintain.",
          "Marketing could not publish on their own. They sent each post to a developer, who added it by hand and took it through QA before it went live. A single post took far too long.",
        ],
      },
      {
        heading: "A year of redesign",
        body: [
          "We moved the site to WordPress and redesigned all of it: new layouts, new content and more pages. Designs and content needed approval from senior people in several countries, so it took almost a year to go live.",
          "I owned both the design and the implementation. I worked with a senior developer at first, then led a junior developer after the senior left.",
        ],
      },
      {
        heading: "What I designed and built",
        points: [
          { title: "Publishing without a developer", text: "Chosen members of the marketing team got their own WordPress access, so they could put a post live whenever they needed to." },
          { title: "Sections before pages", text: "I defined the component architecture and designed 10+ page templates from custom, reusable sections, without an off-the-shelf theme." },
          { title: "Content that updates itself", text: "Custom REST API integrations feed a 50,000+ item tax news archive, Expert Corner articles and country-specific form listings. They replaced manual publishing." },
          { title: "A page for the AI product", text: "I developed the XatBot product page in Claude Design, with prompts and visual references, then built it in Next.js." },
        ],
        figures: [figures.orbitaxXatbot],
      },
      {
        heading: "Why we moved again",
        body: [
          "WordPress solved publishing, but the schedule left little time to optimise. The new site scored about 37 on mobile in Lighthouse, which was too low for a site that depends on search and marketing.",
          "So we moved it to Next.js in about a month, and it went live in November 2026. As one of four engineers, I rebuilt pages and components and restructured the front end so it can keep growing. The home page now scores 99 on mobile.",
          "Marketing kept what they had gained. They still publish on their own, now through a custom admin panel, while developers look after the code.",
          "I still maintain it, adding features and working on technical SEO and performance.",
        ],
      },
    ],
    results: [
      { value: "37 to 99", label: "Mobile Lighthouse score, from about 37 on WordPress to 99 on the Next.js home page, Dec 2026" },
      { value: "100", label: "Lighthouse accessibility, Next.js home page" },
      { value: "Pass", label: "Core Web Vitals on mobile and desktop, Next.js site" },
      { value: "1 month", label: "Approximate time to move from WordPress to Next.js" },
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
      { label: "Role", value: "UI/UX design, across both of my Intellier roles" },
      { label: "Company", value: "Intellier Limited" },
      { label: "Client", value: "Twelve Clothing" },
      { label: "Used in", value: "39 outlets across 8 divisions of Bangladesh" },
    ],
    demo:
      "This is a 2026 redesign concept that I built for this site, with sample data. It puts the two changes from the store visits on one screen.",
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
          { title: "Credit the sale at payment", text: "Staff choose the salesperson while taking payment, so the sale counts towards that person’s incentive." },
          { title: "Edit in the cart row", text: "Quantity and discount can be changed directly in the cart grid, without leaving it." },
        ],
      },
      { heading: "What went into stores", aside: figures.posOriginal },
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
    note:
      "The originals are my designs for the real product at Intellier. The 2026 redesign is my own concept, with a made-up name and sample data. It was not made for Intellier.",
    facts: [
      { label: "Role", value: "UI/UX design, wireframes to final mockups" },
      { label: "Company", value: "Intellier Limited" },
      { label: "Scope", value: "Complete mobile app and selected web screens" },
      { label: "Tools", value: "Figma" },
    ],
    hero: figures.nidleSetup,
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
        figures: [figures.nidleOriginal, figures.nidleCover],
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
  {
    slug: "payra-port",
    client: "Payra Port",
    title: "A water request, from approval to payment",
    summary:
      "I designed a web app for a Bangladeshi seaport that takes a ship’s water request from approval to payment, and built part of it. In 2026 I returned to it and redesigned the main screens.",
    note:
      "The originals are my designs for the real product at Intellier. The 2026 redesign is my own concept, with a made-up name and sample data. It was not made for the client.",
    facts: [
      { label: "Role", value: "UI/UX design, part of the front end" },
      { label: "Company", value: "Intellier Limited" },
      { label: "Client", value: "Payra Port" },
      { label: "Tools", value: "Figma, Angular" },
    ],
    hero: figures.payraApproval,
    sections: [
      {
        heading: "One request, seven steps",
        body: [
          "The port already had its own system and database. We built a new one to their requirements, bringing the data together in one simpler dashboard.",
          "A ship’s agent registers and asks for water. The port approves the request, assigns a time and a water barge, delivers the water and sends a bill. Then the agent pays.",
        ],
      },
      {
        heading: "What I designed and built",
        points: [
          { title: "Every screen", text: "I designed the whole app in Figma, for ship agents and for port staff." },
          { title: "Forms, again and again", text: "The forms took the most rework. We changed them several times." },
          { title: "Part of the front end", text: "I wrote Angular code for the dashboard, the lists and tables, and the forms and pop-ups." },
        ],
      },
      {
        heading: "Returning to my own work",
        body: [
          "My original list showed who asked for water, when and how much. It did not show how far each request had got.",
          "The redesign shows the status of every request in one list. The approval screen puts the facts beside the decision.",
        ],
        figures: [figures.payraOriginal, figures.payraRequests],
        compare: true,
      },
      {
        heading: "What I would do now",
        points: [
          { title: "Facts beside the decision", text: "The person approving sees the amount, the space left in the ship’s tank and the cost, right where they decide." },
          { title: "Status in words", text: "Every request says where it stands, so colour is never the only clue." },
          { title: "New ideas, clearly marked", text: "The tank check is a new idea. It was not in the original." },
        ],
      },
    ],
    results: [],
  },
];

export const getCase = (slug: string) => cases.find((study) => study.slug === slug);
