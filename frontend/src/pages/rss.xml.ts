import type { APIRoute } from "astro";
import { sanityConfigured, sanityFetch } from "../lib/sanity";

export const prerender = true;

const siteUrl = "https://love-catalogue.pages.dev";
const feedQuery = `*[_type == "post" && defined(publishedAt)] | order(publishedAt desc)[0...30]{
  title, "slug": slug.current, excerpt, publishedAt,
  "authorName": author->name
}`;

type FeedPost = {
  title?: string;
  slug?: string;
  excerpt?: string;
  publishedAt?: string;
  authorName?: string;
};

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export const GET: APIRoute = async () => {
  const posts = sanityConfigured
    ? await sanityFetch<FeedPost[]>(feedQuery).catch(() => [])
    : [];

  const items = posts
    .filter((post) => post.slug && post.title)
    .map((post) => {
      const url = `${siteUrl}/${post.slug}/`;
      const published = post.publishedAt
        ? new Date(post.publishedAt).toUTCString()
        : new Date(0).toUTCString();

      return `    <item>
      <title>${escapeXml(post.title || "")}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${published}</pubDate>
      ${post.authorName ? `<author>${escapeXml(post.authorName)}</author>` : ""}
      ${post.excerpt ? `<description>${escapeXml(post.excerpt)}</description>` : ""}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Love Catalogue</title>
    <link>${siteUrl}/</link>
    <description>Thoughtful reads about love, relationships, dating and romance.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
};
