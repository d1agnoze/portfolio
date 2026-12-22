// Ported from the old terminal site (src/Terminal/Commands.tsx, CONSTANT.ts).
// TODO(vdac): this content dates from early 2024. Update experience,
// education dates and the description.

export const profile = {
  handle: "vdac",
  name: "Nguyen Dac Vuong",
  role: "Software developer & humanoid AI proxy",
  description: [
    "I like taking things apart, figuring out how they work, and occasionally putting them back together.",
    "Mostly building software, tinkering with systems, and exploring what I can do with AI.",
    "Curiosity-driven, with a soft spot for developer tools and retro hardware.",
  ],
  synopsis: ["--code", "--tinker", "--experiment", "--blog"],
  /** Shown as `user@host` in the console and the fetch card. */
  host: "vn",
  /** IANA zone for the local clock in the sidebar. */
  timeZone: "Asia/Ho_Chi_Minh",
  /** First day on the job; "uptime" counts from here. */
  since: "2023-06-01",
  github: "d1agnoze",
  repo: "https://github.com/d1agnoze/portfolio",
};

/** Lines of the neofetch-style card on the home page. Uptime and local time are added live. */
export const fetchLines: [string, string][] = [
  ["os", "Fedora Linux"],
  ["shell", "bash"],
  ["stack", "Go · Nuxt · Postgres"],
  ["agents", "Claude Code · Codex"],
  // TODO(vdac): ["editor", "…"], ["keyboard", "…"]
];

/** The /now page (nownownow.com). Bump `updated` whenever you touch it. */
export const now = {
  updated: "2026-12-21",
  sections: [
    {
      label: "Work",
      text: "Software developer at OpenRays since 2026. Keeping production systems healthy, chasing incidents with the operations team, and wiring AI agents into how we build and run things.",
    },
    {
      label: "This site",
      text: "Rebuilt in December 2026 with Astro, set in OpenMono, every page reachable from the keyboard. This page, /uses and the colophon are new. The 2024 terminal version lives on at /v1.",
    },
    // TODO(vdac): add what only you know, e.g.
    // { label: "Learning", text: "…" }, { label: "Reading", text: "…" }, { label: "Tinkering", text: "…" },
  ],
};

/** The /uses page (uses.tech). */
export const uses: { label: string; items: [string, string][] }[] = [
  {
    label: "System",
    items: [
      ["OS", "Fedora Linux"],
      ["Shell", "bash"],
      // TODO(vdac): ["Editor", "…"], ["Terminal", "…"]
    ],
  },
  {
    label: "Agents",
    items: [
      ["Claude Code", "Coding agent in the terminal"],
      ["Codex", "Coding agent from OpenAI"],
      ["OpenCode", "Open-source coding agent, any model"],
      // TODO(vdac): say what each one is good for in your hands; opinions make this page.
    ],
  },
  {
    label: "Stack",
    items: [
      ["Languages", "Go, TypeScript, Rust"],
      ["Front end", "Nuxt; Astro for this site"],
      ["Data", "PostgreSQL, MySQL, Redis"],
      ["Observability", "OpenTelemetry, Grafana, Loki, Tempo"],
      ["Containers", "Docker"],
    ],
  },
  // TODO(vdac): { label: "Hardware", items: [["Laptop", "…"], ["Keyboard", "…"], ["Retro", "…"]] },
];

/** Last.fm "now playing" in the home sidebar. Get a key at last.fm/api/account/create; leave empty to hide. */
export const lastfm = { user: "", apiKey: "" };

/**
 * Guestbook on GitHub Discussions via giscus. Enable Discussions on the repo, install
 * github.com/apps/giscus, then copy the ids giscus.app shows. Leave null to keep it closed.
 */
export const giscus: {
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
} | null = null;

export const experience = [
  {
    period: "2026 – Present",
    company: "OPENRAYS CO., LTD",
    title: "Software Developer",
    stack: [],
    notes: [
      "Maintain and improve production systems.",
      "Coordinate with operations teams to investigate and resolve production incidents.",
      "Integrate AI agents into development and operational workflows.",
    ],
  },
  {
    period: "2024 – 2026",
    company: "Dikasoft CO., LTD",
    title: "Full-Stack Developer",
    stack: ["Go", "Nuxt", "PostgreSQL", "MySQL"],
    notes: [
      "Designed and developed full-stack applications.",
      "Built backend services, third-party integrations, and automation workflows.",
      "Optimized system performance, reliability, and scalability.",
    ],
  },
  {
    period: "2023 – 2024",
    company: "VNCLOUD JSC",
    title: "Web Developer",
    stack: [".NET Core", "Angular", "SQL Server"],
    notes: [
      "Developed and maintained full-stack web applications.",
      "Implemented new features and resolved application defects.",
    ],
  },
];
export const education = [
  {
    period: "2020 - 2024",
    school: "Hanoi University of Civil Engineering",
    major: "IT - Software Engineering",
  },
];

export const skills: [string, string][] = [
  ["Languages", "Go, JavaScript"],
  ["Databases", "PostgreSQL, MySQL, Redis, SQL Server"],
  ["Infrastructure", "Linux, Docker, Git"],
  ["Observability", "OpenTelemetry, Grafana, Loki, Tempo"],
  ["AI-Assisted Development", "AI Coding Agents (Codex, Claude)"],
  [
    "Skills",
    "REST APIs, system design, business automation, performance optimization",
  ],
  ["English Proficiency", "Intermediate"],
];

export const certifications = [
  {
    name: "Foundational C# with Microsoft",
    year: "2023",
    href: "https://www.freecodecamp.org/certification/vdac/foundational-c-sharp-with-microsoft",
  },
];

export const contact: {
  label: string;
  name: string;
  text: string;
  href?: string;
}[] = [
  {
    label: "github",
    name: "GitHub",
    text: "github.com/d1agnoze",
    href: "https://github.com/d1agnoze",
  },
  {
    label: "linkedin",
    name: "LinkedIn",
    text: "linkedin.com/in/vuong-dac",
    href: "https://www.linkedin.com/in/vuong-dac-65b0732b0",
  },
  {
    label: "email",
    name: "Email",
    text: "vuongdac202@gmail.com",
    href: "mailto:vuongdac202@gmail.com",
  },
];
