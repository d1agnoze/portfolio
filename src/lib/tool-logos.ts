// The tools behind `skills` in src/data/profile.ts, as the row of logos on the home page, in this order.
// One-colour SVGs, trimmed, with a width and height that make them look equally big. From Simple Icons (CC0), Devicon (MIT:
// Docker, SQL Server) and Lobe Icons (MIT: Claude, Codex).
import claude from "../assets/tools/claude.svg";
import codex from "../assets/tools/codex.svg";
import docker from "../assets/tools/docker.svg";
import git from "../assets/tools/git.svg";
import go from "../assets/tools/go.svg";
import grafana from "../assets/tools/grafana.svg";
import javascript from "../assets/tools/javascript.svg";
import linux from "../assets/tools/linux.svg";
import mysql from "../assets/tools/mysql.svg";
import opentelemetry from "../assets/tools/opentelemetry.svg";
import postgresql from "../assets/tools/postgresql.svg";
import redis from "../assets/tools/redis.svg";
import sqlserver from "../assets/tools/sqlserver.svg";

export const tools = [
  { name: "Go", Logo: go },
  { name: "JavaScript", Logo: javascript },
  { name: "PostgreSQL", Logo: postgresql },
  { name: "MySQL", Logo: mysql },
  { name: "Redis", Logo: redis },
  { name: "SQL Server", Logo: sqlserver },
  { name: "Linux", Logo: linux },
  { name: "Docker", Logo: docker },
  { name: "Git", Logo: git },
  { name: "OpenTelemetry", Logo: opentelemetry },
  { name: "Grafana", Logo: grafana },
  { name: "Codex", Logo: codex },
  { name: "Claude", Logo: claude },
];
