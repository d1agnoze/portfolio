export type Project = {
  slug: string;
  name: string;
  summary: string;
  years?: string;
  /** Small label next to the name on the home page. */
  badge?: string;
  kind: "work" | "personal";
  stack: string[];
  details: [string, string][];
  description: string;
  /** What I did myself, as opposed to what the product does. Shown on /projects. Numbers beat adjectives. */
  highlights?: [title: string, text: string][];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "pawdo",
    name: "Pawdo",
    summary: "Print-on-demand & dropship fulfillment platform",
    years: "2025 - Present",
    badge: "Latest work",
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
      [
        "Order automation",
        "Orders move through the system as background jobs, not by hand. Scheduling is fair across sellers, so one large import cannot hold up everyone else's orders.",
      ],
      [
        "Shipment tracking",
        "Integrated 25+ shipping carriers, so sellers and staff can follow every parcel in Pawdo instead of on each carrier's own site. DHL put up the biggest fight.",
      ],
      ["Database", "Query and index work on PostgreSQL along the order hot paths."],
      [
        "Tracing",
        "OpenTelemetry across the portals and services, so an incident starts from a trace instead of a guess.",
      ],
    ],
    links: [{ label: "pawdo.com", href: "https://pawdo.com" }],
  },
  {
    slug: "inkble",
    name: "Inkble",
    summary: "Global print-on-demand platform",
    years: "2024 - Present",
    kind: "work",
    stack: ["Go", "Nuxt", "MySQL"],
    details: [
      ["role", "Full-stack developer"],
      ["team", "10 people"],
    ],
    description:
      "An end-to-end print-on-demand platform that lets online sellers run their business in one place: connect their stores, manage products and designs, and have orders printed and shipped worldwide by partner factories. It automates design mapping, order syncing, fulfillment and tracking for more than a million order lines, and gives sellers sales analytics, ad campaign tools and an AI assistant that answers everyday questions about their orders.",
    highlights: [
      ["Shopify orders", "An order placed in a seller's Shopify store shows up in Inkble, ready to be printed."],
      ["Shopify products", "Products stay matched between the store and Inkble, so each order line gets the right design."],
      ["Shopify fulfillment", "When a factory ships an order, the fulfillment and its tracking go back to the store."],
    ],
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
    highlights: [
      ["PDF and Excel templating", "Quotes, repair orders and stock reports, filled in from templates with data straight from the system."],
      ["Stored procedures", "Wrote SQL Server stored procedures for the queries behind the app."],
    ],
    links: [],
  },
];
