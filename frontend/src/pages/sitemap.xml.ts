import type { APIRoute } from "astro";
import { sanityConfigured, sanityFetch } from "../lib/sanity";
import { allPostSlugsQuery, allPageSlugsQuery } from "../lib/queries";

export const prerender = true;
const siteUrl = "https://love-catalogue.pages.dev";
const escapeXml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const GET: APIRoute = async () => {
  const [posts, pages, categories, authors, tags] = sanityConfigured
    ? await Promise.all([
        sanityFetch<{ slug: string }[]>(allPostSlugsQuery).catch(() => []),
        sanityFetch<{ slug: string }[]>(allPageSlugsQuery).catch(() => []),
        sanityFetch<{ slug: string }[]>(`*[_type == "category" && defined(slug.current)]{"slug": slug.current}`).catch(() => []),
        sanityFetch<{ slug: string }[]>(`*[_type == "author" && defined(slug.current)]{"slug": slug.current}`).catch(() => []),
        sanityFetch<{ slug: string }[]>(`*[_type == "tag" && defined(slug.current)]{"slug": slug.current}`).catch(() => []),
      ])
    : [[], [], [], [], []];

  const urls = [
    `${siteUrl}/`, `${siteUrl}/search/`,
    ...posts.map(({ slug }) => `${siteUrl}/${slug}/`),
    ...pages.map(({ slug }) => `${siteUrl}/${slug}/`),
    ...categories.map(({ slug }) => `${siteUrl}/category/${slug}/`),
    ...authors.map(({ slug }) => `${siteUrl}/author/${slug}/`),
    ...tags.map(({ slug }) => `${siteUrl}/tag/${slug}/`),
  ];
  const uniqueUrls = [...new Set(urls)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${uniqueUrls.map(url => `  <url><loc>${escapeXml(url)}</loc></url>`).join("\n")}\n</urlset>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
};
