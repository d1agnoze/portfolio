// The hidden console, for anyone who misses the 2024 terminal. Press ` to open.
import { navigate } from "astro:transitions/client";
import { soundOn, setSound } from "./sound";
import { crtOn, setCrt } from "./crt";
import { timeIn, uptime } from "./life";

type Target = { name: string; href: string; note: string; kind: "page" | "project" | "post" };
type Data = {
  user: string;
  name: string;
  role: string;
  bio: string[];
  since: string;
  timeZone: string;
  logo: string[];
  fetch: [string, string][];
  now: { updated: string; sections: { label: string; text: string }[] };
  contact: { name: string; text: string; href: string }[];
  targets: Target[];
};
type Part = string | { text: string; href?: string; cls?: string };
type Command = { help?: string; run: (args: string[], data: Data) => void };

const history: string[] = [];
let back = 0;

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;
const dialog = () => el<HTMLDialogElement>("console");
const input = () => el<HTMLInputElement>("console-in");

function data(): Data | null {
  try {
    return JSON.parse(el("console-data")?.textContent ?? "");
  } catch {
    return null;
  }
}

function print(...parts: Part[]): HTMLElement {
  const row = document.createElement("div");
  const out = el("console-out");
  if (!out) return row;
  row.className = "console__row";
  for (const p of parts) {
    if (typeof p === "string") {
      row.append(p);
      continue;
    }
    const node = document.createElement(p.href ? "a" : "span");
    node.textContent = p.text;
    if (p.cls) node.className = p.cls;
    if (node instanceof HTMLAnchorElement && p.href) {
      node.href = p.href;
      if (isArchive(p.href)) node.dataset.astroReload = "";
    }
    row.append(node);
  }
  out.append(row);
  out.scrollTop = out.scrollHeight;
  return row;
}

const dim = (text: string): Part => ({ text, cls: "dim" });
const key = (text: string): Part => ({ text, cls: "console__key" });
const isArchive = (href: string) => /^\/v1(\/|$)/.test(new URL(href, location.href).pathname);

function cwd(): string {
  const path = location.pathname.replace(/\/+$/, "");
  return path ? `~${path}` : "~";
}

function go(href: string) {
  dialog()?.close();
  if (isArchive(href)) location.href = href;
  else navigate(href);
}

function resolve(arg: string, d: Data): Target | undefined {
  const q = arg.replace(/^~?\/*/, "").replace(/\/+$/, "").toLowerCase();
  if (!q || q === "~" || q === "..") return d.targets.find((t) => t.name === "home");
  return (
    d.targets.find((t) => t.name === q) ??
    d.targets.find((t) => t.name.endsWith(`/${q}`)) ??
    d.targets.find((t) => t.name.startsWith(q))
  );
}

const commands: Record<string, Command> = {
  help: {
    help: "this list",
    run: () => {
      for (const [name, c] of Object.entries(commands)) if (c.help) print(key(name.padEnd(12)), dim(c.help));
      print(dim("Tab completes, ↑ ↓ walk history, Esc or ` closes."));
    },
  },
  whoami: { help: "name and title", run: (_, d) => print(`${d.name}, ${d.role.toLowerCase()}`) },
  bio: { help: "a few lines about me", run: (_, d) => d.bio.forEach((l) => print(l)) },
  neofetch: {
    help: "system info, sort of",
    run: (_, d) => {
      const px: Record<string, string> = { "#": "console__px", o: "console__px console__px--hi", s: "console__px console__px--lo" };
      const info: Part[][] = [
        [key(d.user)],
        [dim("-".repeat(d.user.length))],
        ...d.fetch.map(([k, v]) => [key(`${k}: `), v]),
        [key("uptime: "), uptime(d.since, true)],
        [key("local: "), timeIn(d.timeZone)],
      ];
      d.logo.forEach((row, i) => {
        const pixels: Part[] = [...row].map((c) => (px[c] ? { text: "██", cls: px[c] } : "  "));
        print(...pixels, "   ", ...(info[i] ?? [])).classList.add("console__row--art");
      });
    },
  },
  ls: {
    help: "list pages; ls projects, ls blog",
    run: (args, d) => {
      const kind = /^proj/.test(args[0] ?? "") ? "project" : /^(blog|post)/.test(args[0] ?? "") ? "post" : "page";
      const list = d.targets.filter((t) => t.kind === kind);
      const width = Math.max(...list.map((t) => t.name.length)) + 2;
      list.forEach((t) => print({ text: t.name.padEnd(width), href: t.href, cls: "console__key" }, dim(t.note)));
    },
  },
  cd: {
    help: "go to a page: cd blog, cd projects/pawdo",
    run: (args, d) => {
      const t = resolve(args[0] ?? "", d);
      if (!t) return print(`cd: no such page: ${args[0]}. Try 'ls'.`);
      print(dim(`→ ${t.href}`));
      setTimeout(() => go(t.href), 150);
    },
  },
  now: {
    help: "what I'm doing this month",
    run: (_, d) => {
      d.now.sections.forEach((s) => print(key(`${s.label}: `), s.text));
      print(dim(`updated ${d.now.updated}`));
    },
  },
  contact: {
    help: "where to find me",
    run: (_, d) => d.contact.forEach((c) => print(key(c.name.padEnd(10)), { text: c.text, href: c.href })),
  },
  date: { help: "my local time", run: (_, d) => print(new Date().toLocaleString("en-GB", { timeZone: d.timeZone, dateStyle: "full", timeStyle: "short" })) },
  uptime: {
    help: "time since my first job",
    run: (_, d) => print(`up ${uptime(d.since, true)}, 1 user, load average: 0.42 coffee, 1.00 bugs, 0.73 PRs`),
  },
  sound: {
    help: "keyboard clicks: sound on, sound off",
    run: (args) => {
      setSound(args[0] ? args[0] === "on" : !soundOn());
      print(`sound ${soundOn() ? "on" : "off"}`);
    },
  },
  crt: {
    help: "old monitor mode: crt on, crt off",
    run: (args) => {
      setCrt(args[0] ? args[0] === "on" : !crtOn());
      print(`crt ${crtOn() ? "on" : "off"}`);
    },
  },
  disassemble: {
    help: "take this computer apart",
    run: () => {
      dialog()?.close();
      document.querySelector<HTMLElement>("[data-action=machine]")?.click();
    },
  },
  history: { help: "what you typed", run: () => history.forEach((h, i) => print(dim(String(i + 1).padStart(4) + "  "), h)) },
  clear: { help: "clear the screen", run: () => el("console-out")?.replaceChildren() },
  exit: { help: "close the console", run: () => dialog()?.close() },
  echo: { run: (args) => print(args.join(" ")) },
  cat: {
    run: (args, d) => {
      const f = (args[0] ?? "").replace(/\.(txt|md)$/, "");
      if (f in commands && ["bio", "now", "contact"].includes(f)) return commands[f].run([], d);
      print(`cat: ${args[0] ?? ""}: No such file. Try 'cat bio.txt'.`);
    },
  },
  sudo: {
    run: (args, d) => {
      if (/^hire/.test(args.join(" "))) {
        print(dim("[sudo] password for recruiter: ********"));
        print("Access granted. Opening contact details…");
        const about = d.targets.find((t) => t.name === "about");
        if (about) setTimeout(() => go(`${about.href}#contact`), 700);
        return;
      }
      print(`${d.user.split("@")[0]} is not in the sudoers file. This incident will be reported.`);
    },
  },
  rm: { run: () => print("rm: refusing to remove '/': it took two rewrites to get here.") },
  matrix: { run: () => print("Matrix rain? In this economy? Nah.") },
  vim: { run: () => print("You'd never leave. Try 'help'.") },
};
const aliases: Record<string, string> = { open: "cd", q: "exit", ":q": "exit", quit: "exit", fetch: "neofetch", man: "help", "?": "help" };

function run(line: string) {
  const d = data();
  if (!d) return;
  print({ text: `${d.user}:${cwd()}$ `, cls: "console__prompt" }, line);
  const [word = "", ...args] = line.trim().split(/\s+/);
  if (!word) return;
  history.push(line.trim());
  const name = aliases[word] ?? word;
  const cmd = commands[name];
  if (cmd) cmd.run(args, d);
  else print(`${word}: command not found. Try 'help'.`);
}

function complete(value: string) {
  const d = data();
  if (!d) return value;
  const [word, ...rest] = value.split(" ");
  const options = rest.length
    ? ["cd", "open", "ls"].includes(word)
      ? (word === "ls" ? ["projects", "blog"] : d.targets.map((t) => t.name)).filter((n) => n.startsWith(rest.join(" ")))
      : []
    : Object.keys(commands).filter((n) => commands[n].help && n.startsWith(word));
  if (options.length === 1) return rest.length ? `${word} ${options[0]}` : `${options[0]} `;
  if (options.length > 1) print(dim(options.join("  ")));
  // like a shell: extend to the longest prefix all options share
  let common = options[0] ?? "";
  for (const o of options) while (!o.startsWith(common)) common = common.slice(0, -1);
  const typed = rest.length ? rest.join(" ") : word;
  if (common.length > typed.length) return rest.length ? `${word} ${common}` : common;
  return value;
}

export function openConsole() {
  const dlg = dialog();
  const field = input();
  const d = data();
  if (!dlg || !field || !d || dlg.open) return;
  const prompt = el("console-prompt");
  if (prompt) prompt.textContent = `${d.user}:${cwd()}$`;
  if (!el("console-out")?.childElementCount) {
    print(key(d.user), dim(" · type 'help' for commands, Esc to close"));
  }
  back = history.length;
  dlg.showModal();
  field.focus();
}

export function consoleOpen(): boolean {
  return Boolean(dialog()?.open);
}

export function wireConsole() {
  const dlg = dialog();
  const field = input();
  if (!dlg || !field) return;
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
    else if (!(e.target as Element).closest("a") && !getSelection()?.toString()) field.focus();
  });
  field.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      run(field.value);
      field.value = "";
      back = history.length;
      const prompt = el("console-prompt");
      const d = data();
      if (prompt && d) prompt.textContent = `${d.user}:${cwd()}$`;
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      back = Math.min(Math.max(back + (e.key === "ArrowUp" ? -1 : 1), 0), history.length);
      field.value = history[back] ?? "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      field.value = complete(field.value);
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      el("console-out")?.replaceChildren();
    } else if (e.ctrlKey && e.key.toLowerCase() === "c" && field.selectionStart === field.selectionEnd && !getSelection()?.toString()) {
      e.preventDefault();
      print(`${field.value}^C`);
      field.value = "";
    } else if ((e.key === "`" || e.key === "~") && !field.value) {
      e.preventDefault();
      dlg.close();
    }
  });
}
