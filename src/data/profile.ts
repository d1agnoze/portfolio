// Ported from the old terminal site (src/Terminal/Commands.tsx, CONSTANT.ts).
// TODO(vdac): this content dates from early 2024. Update experience,
// education dates and the description.

export const profile = {
  handle: "vdac",
  name: "Nguyen Dac Vuong",
  role: "software developer & humanoid AI proxy",
  description: [
    "I like taking things apart, figuring out how they work, and occasionally putting them back together.",
    "Mostly building software, tinkering with systems, and exploring what I can do with AI.",
    "Curiosity-driven, with a soft spot for developer tools and retro hardware.",
  ],
  synopsis: ["--code", "--tinker", "--experiment", "--blog"],
};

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
  ["Programming Languages", "Go, JavaScript, TypeScript, Rust"],
  ["Databases", "PostgreSQL, MySQL, Redis, SQL Server"],
  ["Infrastructure", "Linux, Docker, Git"],
  ["Observability", "OpenTelemetry, Grafana, Loki, Tempo"],
  ["AI-Assisted Development", "AI Coding Agents (Codex, Claude)"],
  ["Software Engineering", "REST APIs, system design, business automation, performance optimization"],
  ["English Proficiency", "Intermediate"],
];

export const certifications = [
  {
    name: "Foundational C# with Microsoft",
    year: "2023",
    href: "https://www.freecodecamp.org/certification/vdac/foundational-c-sharp-with-microsoft",
  },
];

export const contact: { label: string; name: string; text: string; href?: string }[] = [
  { label: "github", name: "GitHub", text: "github.com/d1agnoze", href: "https://github.com/d1agnoze" },
  { label: "linkedin", name: "LinkedIn", text: "linkedin.com/in/vuong-dac", href: "https://www.linkedin.com/in/vuong-dac-65b0732b0" },
];
