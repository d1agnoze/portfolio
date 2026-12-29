import { navigate } from "astro:transitions/client";
import { openConsole, consoleOpen, wireConsole } from "./console";
import { click, coolHits, warmHits, soundOn, setSound, syncSound } from "./sound";
import { tick, nowPlaying } from "./life";
import { forceSeat, looseParts, syncLoose } from "./fault";
import { crtOn, setCrt, syncCrt, wireCrtCursor } from "./crt";

type Item = { group: string; label: string; hint?: string; href: string; keywords?: string };

const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel);
const palette = () => $<HTMLDialogElement>("#palette");

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

const isExternal = (href: string) => /^https?:\/\//.test(href) && new URL(href).host !== location.host;

async function stepBack() {
  const buttons = document.querySelectorAll<HTMLElement>("[data-action=machine]");
  buttons.forEach((b) => b.setAttribute("aria-busy", "true"));
  try {
    await (await import("./machine")).openMachine();
  } catch (err) {
    // no WebGL, or the chunk didn't load: the page works fine without it
    console.warn("The machine could not start:", err);
    buttons.forEach((b) => (b.hidden = true));
  } finally {
    buttons.forEach((b) => b.removeAttribute("aria-busy"));
  }
}

function go(href: string) {
  if (href === "#console") openConsole();
  else if (href === "#machine") stepBack();
  else if (href === "#sound") setSound(!soundOn());
  else if (href === "#crt") setCrt(!crtOn());
  else if (isExternal(href)) window.open(href, "_blank", "noopener,noreferrer");
  else if (href.startsWith("mailto:")) location.href = href;
  else navigate(href);
}

/** Off-site links (incl. ones written in posts) open in a new tab. */
function wireLinks() {
  document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
    if (!isExternal(a.href)) return;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });
}

/* ── search palette ────────────────────────────────────── */
let results: Item[] = [];
let active = 0;

function index(): Item[] {
  try {
    return JSON.parse($("#palette-index")?.textContent ?? "[]");
  } catch {
    return [];
  }
}

function search(query: string): Item[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const all = index();
  if (!words.length) return all.filter((i) => i.group !== "Links");
  const q = words.join(" ");
  // title matches rank above matches in hints and keywords; groups follow their best match
  const score = (i: Item) => {
    const label = i.label.toLowerCase();
    return label.startsWith(q) ? 3 : label.includes(q) ? 2 : 1;
  };
  const hits = all.filter((i) => {
    const text = `${i.label} ${i.hint ?? ""} ${i.keywords ?? ""} ${i.group}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
  const best = new Map<string, number>();
  for (const i of hits) best.set(i.group, Math.max(best.get(i.group) ?? 0, score(i)));
  const groups = [...best.keys()];
  return hits
    .map((item, at) => ({ item, at }))
    .sort(
      (a, b) =>
        best.get(b.item.group)! - best.get(a.item.group)! ||
        groups.indexOf(a.item.group) - groups.indexOf(b.item.group) ||
        score(b.item) - score(a.item) ||
        a.at - b.at,
    )
    .map((x) => x.item);
}

function render() {
  const list = $("#palette-list");
  const input = palette()?.querySelector("input");
  if (!list || !input) return;
  list.replaceChildren();
  if (!results.length) {
    const li = document.createElement("li");
    li.className = "palette__empty";
    li.textContent = `Nothing matches “${input.value}”.`;
    list.append(li);
    input.removeAttribute("aria-activedescendant");
    return;
  }
  let group = "";
  results.forEach((item, i) => {
    if (item.group !== group) {
      group = item.group;
      const head = document.createElement("li");
      head.className = "palette__group";
      head.setAttribute("role", "presentation");
      head.textContent = group;
      list.append(head);
    }
    const li = document.createElement("li");
    li.className = "palette__option";
    li.id = `palette-opt-${i}`;
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", String(i === active));
    const a = document.createElement("a");
    a.href = item.href;
    a.tabIndex = -1;
    const label = document.createElement("span");
    label.textContent = item.label;
    a.append(label);
    if (item.hint) {
      const hint = document.createElement("span");
      hint.className = "hint";
      hint.textContent = item.hint;
      a.append(hint);
    }
    a.addEventListener("click", (e) => {
      e.preventDefault();
      palette()?.close();
      go(item.href);
    });
    a.addEventListener("mousemove", () => select(i));
    li.append(a);
    list.append(li);
  });
  input.setAttribute("aria-activedescendant", `palette-opt-${active}`);
}

function select(i: number) {
  if (!results.length || i === active) return;
  active = (i + results.length) % results.length;
  document.querySelectorAll(".palette__option").forEach((el) => {
    el.setAttribute("aria-selected", String(el.id === `palette-opt-${active}`));
  });
  palette()?.querySelector("input")?.setAttribute("aria-activedescendant", `palette-opt-${active}`);
  $(`#palette-opt-${active}`)?.scrollIntoView({ block: "nearest" });
}

function openPalette() {
  const dialog = palette();
  const input = dialog?.querySelector("input");
  if (!dialog || !input || dialog.open) return;
  input.value = "";
  results = search("");
  active = 0;
  render();
  dialog.showModal();
  input.focus();
}

function wirePalette() {
  const dialog = palette();
  const input = dialog?.querySelector("input");
  if (!dialog || !input) return;
  input.addEventListener("input", () => {
    results = search(input.value);
    active = 0;
    render();
  });
  input.addEventListener("keydown", (e) => {
    const down = e.key === "ArrowDown" || (e.ctrlKey && e.key === "n");
    const up = e.key === "ArrowUp" || (e.ctrlKey && e.key === "p");
    if (down || up) {
      e.preventDefault();
      select(active + (down ? 1 : -1));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      dialog.close();
      go(results[active].href);
    }
  });
  // click on the backdrop closes
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}

/* ── lists: J/K move between rows ──────────────────────── */
function rows(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>("main :is(a.row, button.row, a.project)")].filter(
    (r) => r.offsetParent !== null,
  );
}

function move(dir: 1 | -1) {
  const list = rows();
  if (!list.length) return scrollBy({ top: dir * 120 });
  const at = list.indexOf(document.activeElement as HTMLElement);
  const next = at === -1 ? (dir === 1 ? 0 : list.length - 1) : Math.min(Math.max(at + dir, 0), list.length - 1);
  list[next].focus({ focusVisible: true } as FocusOptions);
  list[next].scrollIntoView({ block: "nearest" });
}

/* ── global keys ───────────────────────────────────────── */
// clicks for every key press, when the visitor has turned sound on
document.addEventListener(
  "keydown",
  (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !soundOn()) return;
    if (e.key.length === 1 || e.key === "Backspace") click();
    else if (e.key === "Enter") click("enter");
  },
  { capture: true },
);

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    const dialog = palette();
    return dialog?.open ? dialog.close() : openPalette();
  }
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
  if (palette()?.open || consoleOpen() || isTyping(e.target)) return;

  if (e.key === "`" || e.key === "~" || e.code === "Backquote") {
    e.preventDefault();
    return openConsole();
  }
  const key = e.key.toLowerCase();
  if (key === "/" || key === "s") {
    e.preventDefault();
    return openPalette();
  }
  if (key === "j" || key === "k") {
    e.preventDefault();
    return move(key === "j" ? 1 : -1);
  }
  if (key === "escape") {
    (document.activeElement as HTMLElement | null)?.blur();
    return;
  }
  const target = document.querySelector<HTMLElement>(`[data-hotkey="${CSS.escape(key)}"]`);
  if (target) {
    e.preventDefault();
    target.click();
  }
});

/* ── code blocks: language label and copy button ───────── */
function wireCodeBlocks() {
  document.querySelectorAll<HTMLPreElement>("[data-prose] pre").forEach((pre) => {
    if (pre.previousElementSibling?.classList.contains("codeblock__bar")) return;
    const bar = document.createElement("div");
    bar.className = "codeblock__bar";
    const lang = document.createElement("span");
    lang.textContent = pre.dataset.language && pre.dataset.language !== "plaintext" ? pre.dataset.language : "";
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "codeblock__copy";
    copy.textContent = "Copy";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText);
        copy.textContent = "Copied";
      } catch {
        copy.textContent = "Copy failed";
      }
      setTimeout(() => (copy.textContent = "Copy"), 1500);
    });
    bar.append(lang, copy);
    pre.before(bar);
  });
}

const readyHits = () => (looseParts().length && document.querySelector("[data-action=force]") ? warmHits() : coolHits());
readyHits(); // now, during the boot sequence: astro:page-load waits for the whole page

document.addEventListener("astro:page-load", () => {
  document.querySelectorAll<HTMLElement>("[data-js]").forEach((el) => (el.hidden = false));
  document.querySelectorAll("[data-action=search]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.preventDefault();
      openPalette();
    }),
  );
  document.querySelectorAll("[data-action=console]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.preventDefault();
      openConsole();
    }),
  );
  document.querySelectorAll("[data-action=sound]").forEach((b) => b.addEventListener("click", () => setSound(!soundOn())));
  document.querySelectorAll("[data-action=crt]").forEach((b) => b.addEventListener("click", () => setCrt(!crtOn())));
  document.querySelectorAll("[data-action=machine]").forEach((b) => b.addEventListener("click", stepBack));
  document.querySelectorAll("[data-action=force]").forEach((b) => b.addEventListener("click", forceSeat));
  readyHits();
  syncSound();
  syncCrt();
  wirePalette();
  wireConsole();
  wireCodeBlocks();
  wireLinks();
  tick();
  nowPlaying();
});

// ClientRouter copies the new page's <html> attributes over ours; put CRT mode and the loose parts back before it paints.
document.addEventListener("astro:after-swap", () => {
  syncCrt();
  syncLoose();
});
wireCrtCursor();

setInterval(tick, 30_000);
