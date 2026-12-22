// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import acid from "./src/styles/shiki-acid.mjs";

// Served from the root of a custom domain. `site` feeds canonical URLs,
// the RSS feed and the sitemap.
export default defineConfig({
  site: "https://vdac.id.vn",
  base: "/",
  trailingSlash: "ignore",
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: { theme: acid, wrap: false },
  },
});
