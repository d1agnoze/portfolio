// Shiki theme built from the site palette (see src/styles/global.css).
const c = {
  bg: "#1c241c",
  fg: "#bfd4c0",
  bright: "#e4f2e4",
  dim: "#7d9a80",
  punct: "#8aa38c",
  green: "#00ff41",
  acid: "#c8ff00",
  mint: "#7dffb0",
  moss: "#9be89b",
};

/** @type {import("@shikijs/types").ThemeRegistration} */
export default {
  name: "acid",
  type: /** @type {const} */ ("dark"),
  colors: { "editor.background": c.bg, "editor.foreground": c.fg },
  tokenColors: [
    { settings: { foreground: c.fg, background: c.bg } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: c.dim, fontStyle: "italic" } },
    { scope: ["keyword", "storage", "storage.type", "keyword.control", "keyword.operator.new", "keyword.operator.expression", "variable.language", "markup.heading", "entity.name.tag"], settings: { foreground: c.green } },
    { scope: ["string", "string.quoted", "string.template", "markup.inline.raw", "markup.fenced_code"], settings: { foreground: c.acid } },
    { scope: ["constant.numeric", "constant.language", "constant.character", "support.constant", "variable.other.constant"], settings: { foreground: c.moss } },
    { scope: ["entity.name.function", "support.function", "meta.function-call", "variable.function"], settings: { foreground: c.bright } },
    { scope: ["entity.name.type", "entity.name.class", "support.type", "support.class", "entity.other.inherited-class", "storage.type.primitive"], settings: { foreground: c.mint } },
    { scope: ["entity.other.attribute-name", "variable.parameter", "meta.object-literal.key", "support.type.property-name"], settings: { foreground: c.moss } },
    { scope: ["punctuation", "meta.brace", "keyword.operator", "punctuation.separator", "punctuation.terminator"], settings: { foreground: c.punct } },
    { scope: ["markup.bold"], settings: { fontStyle: "bold", foreground: c.bright } },
    { scope: ["markup.italic"], settings: { fontStyle: "italic" } },
    { scope: ["markup.inserted"], settings: { foreground: c.green } },
    { scope: ["markup.deleted", "invalid"], settings: { foreground: "#ff5f56" } },
  ],
};
