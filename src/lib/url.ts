const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Site-relative path → base-prefixed URL. Page paths get a trailing slash. */
export function url(path = ""): string {
  const clean = path.replace(/^\/+/, "");
  if (!clean) return `${base}/`;
  const [p, hash = ""] = clean.split("#");
  const isFile = /\.[a-z0-9]+$/i.test(p);
  const withSlash = isFile || p.endsWith("/") ? p : `${p}/`;
  return `${base}/${withSlash}${hash ? `#${hash}` : ""}`;
}

/** Attributes that open an off-site link in a new tab; nothing for site links. */
export function external(href = ""): { target?: string; rel?: string } {
  return /^https?:\/\//.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
