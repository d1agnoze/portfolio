export type Project = {
  slug: string;
  name: string;
  summary: string;
  years?: string;
  kind: "work" | "personal";
  stack: string[];
  details: [string, string][];
  description: string;
  /** What I did myself, as opposed to what the product does. Numbers beat adjectives. */
  highlights?: string[];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "pawdo",
    name: "Pawdo",
    summary: "Print-on-demand & dropship fulfillment platform",
    years: "2025 - Present",
    kind: "work",
    stack: ["Go", "Nuxt", "OpenTelemetry", "PostgreSQL"],
    details: [
      ["role", "Full-stack developer"],
      ["team", "8 developers"],
    ],
    description:
      "A fulfillment platform that lets e-commerce sellers hand off their whole order process: print-on-demand production, product sourcing, warehousing, international shipping and delivery tracking. Sellers, back-office staff and warehouse operators each work in their own portal and see the same up-to-date status for every order. This cut manual coordination between teams and made fulfillment more reliable for both sellers and their customers.",
    // TODO(vdac): add the numbers: queue wait before/after, query times, orders per day.
    highlights: [
      "Fair scheduling for background jobs across tenants, so one large seller's import cannot hold up everyone else's orders.",
      "Query and index work on PostgreSQL along the order hot paths.",
      "Tracing with OpenTelemetry across the portals and services, so an incident starts from a trace instead of a guess.",
    ],
    links: [{ label: "pawdo.com", href: "https://pawdo.com" }],
  },
  {
    slug: "inkble",
    name: "Inkble",
    summary: "Global print-on-demand platform",
    years: "2024 - present",
    kind: "work",
    stack: ["Go", "Nuxt", "MySQL"],
    details: [
      ["role", "Full-stack developer"],
      ["team", "10 people"],
    ],
    description:
      "An end-to-end print-on-demand platform that lets online sellers run their business in one place: connect their stores, manage products and designs, and have orders printed and shipped worldwide by partner factories. It automates design mapping, order syncing, fulfillment and tracking for more than a million order lines, and gives sellers sales analytics, ad campaign tools and an AI assistant that answers everyday questions about their orders.",
    // TODO(vdac): highlights: what you built yourself here.
    links: [{ label: "inkble.com", href: "https://inkble.com" }],
  },
  {
    slug: "tmss",
    name: "TMSS",
    summary: "Toyota Marketing Sale Service",
    years: "2023 - 2024",
    kind: "work",
    stack: [".NET Core", "Angular", "SQL Server"],
    details: [
      ["role", "Full-stack developer"],
      ["team", "10 people"],
    ],
    description:
      "A web application Toyota employees use to manage spare-parts inventory, imports and exports, repair services and customer relations. It streamlined those processes, kept them compliant with regulations and improved customer satisfaction.",
    links: [],
  },
];
