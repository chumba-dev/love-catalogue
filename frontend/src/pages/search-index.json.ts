import type { APIRoute } from "astro";
import { sanityConfigured, sanityFetch } from "../lib/sanity";
import { searchIndexQuery } from "../lib/queries";

export const GET: APIRoute = async () => {
  if (!sanityConfigured) {
    return new Response(JSON.stringify({ error: "Search index is not configured." }), {
      status: 503,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  try {
    const posts = await sanityFetch<any[]>(searchIndexQuery);
    return new Response(JSON.stringify(posts), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300, s-maxage=3600",
      },
    });
  } catch (error) {
    console.error("Unable to generate the search index:", error);
    return new Response(JSON.stringify({ error: "Search index is temporarily unavailable." }), {
      status: 503,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
};
