import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPosts } from "../lib/posts";
import { url } from "../lib/url";

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: "vdac / blog",
    description: "Posts on web development and the tools I build.",
    site: new URL(url(), context.site).href,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: url(`blog/${p.id}`),
      categories: p.data.tags,
    })),
    customData: "<language>en</language>",
  });
}
