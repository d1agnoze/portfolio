import { getPosts, fmtDate } from "./posts";
import { profile } from "../data/profile";

export type Card = { key: string; kicker: string; title: string; text: string };

/** Social preview cards: one for the site, one per post. Keys become /og/<key>.png. */
export async function cards(): Promise<Card[]> {
  const posts = await getPosts();
  return [
    { key: "site", kicker: "vdac.id.vn", title: profile.name.replace(/\p{Extended_Pictographic}|\p{Regional_Indicator}/gu, "").trim(), text: profile.role },
    ...posts.map((p) => ({
      key: `blog/${p.id}`,
      kicker: `vdac.id.vn / blog · ${fmtDate(p.data.date)}`,
      title: p.data.title,
      text: p.data.description,
    })),
  ];
}

/** The card for a page: its post's card, or the site card. */
export async function cardFor(pathname: string): Promise<string> {
  const key = pathname.replace(/^\/+|\/+$/g, "");
  return (await cards()).some((c) => c.key === key) ? key : "site";
}
