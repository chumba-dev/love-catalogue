import { readFileSync, writeFileSync } from "node:fs";

const p = "frontend/src/pages/[slug].astro";
const q = "frontend/src/lib/queries.ts";
let page = readFileSync(p, "utf8");
let queries = readFileSync(q, "utf8");

function replaceOne(source, oldText, newText, label) {
  const n = source.split(oldText).length - 1;
  if (n !== 1) throw new Error(`${label}: expected one exact match, found ${n}. Files were not written.`);
  return source.replace(oldText, newText);
}

const oldCall = `const relatedPosts = post?.category?._id
  ? await sanityFetch<any[]>(relatedPostsQuery, {
      categoryId: post.category._id,
      currentId: post._id,
    }).catch(() => [])
  : [];`;
const newCall = `const relatedPosts = post && (post.category?._id || post.author?._id)
  ? await sanityFetch<any[]>(relatedPostsQuery, {
      categoryId: post.category?._id || "",
      authorId: post.author?._id || "",
      currentId: post._id,
    }).catch(() => [])
  : [];`;

const oldSchema = `const articleSchema = post ? {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: post.title,
  description: pageDescription,
  image: cover ? [cover] : undefined,
  datePublished: post.publishedAt,
  dateModified: post.updatedAt || post.publishedAt,
  author: post.author?.name
    ? { "@type": "Person", name: post.author.name }
    : { "@type": "Organization", name: "Love Catalogue" },
  mainEntityOfPage: canonical,
  publisher: { "@type": "Organization", name: "Love Catalogue" },
} : undefined;`;

const newSchema = `const articleSchema = post ? {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BlogPosting",
      "@id": \`\${canonical}#article\`,
      headline: post.title,
      description: pageDescription,
      ...(cover ? { image: [cover] } : {}),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt || post.publishedAt,
      author: post.author?.name
        ? {
            "@type": "Person",
            name: post.author.name,
            ...(post.author.slug ? { url: \`\${siteUrl}/author/\${post.author.slug}/\` } : {}),
          }
        : { "@id": \`\${siteUrl}/#organization\` },
      publisher: { "@id": \`\${siteUrl}/#organization\` },
      mainEntityOfPage: { "@id": canonical },
      ...(post.category?.title ? { articleSection: post.category.title } : {}),
      ...(post.tags?.length ? { keywords: post.tags.map((tag: any) => tag.title).filter(Boolean) } : {}),
      isPartOf: { "@id": \`\${siteUrl}/#website\` },
      inLanguage: "en-KE",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        ...(post.category?.title && post.category?.slug
          ? [{ "@type": "ListItem", position: 2, name: post.category.title, item: \`\${siteUrl}/category/\${post.category.slug}/\` }]
          : []),
        {
          "@type": "ListItem",
          position: post.category?.title && post.category?.slug ? 3 : 2,
          name: post.title,
          item: canonical,
        },
      ],
    },
    { "@type": "Organization", "@id": \`\${siteUrl}/#organization\`, name: "Love Catalogue", url: siteUrl },
    { "@type": "WebSite", "@id": \`\${siteUrl}/#website\`, name: "Love Catalogue", url: siteUrl, inLanguage: "en-KE", publisher: { "@id": \`\${siteUrl}/#organization\` } },
  ],
} : undefined;`;

const oldQuery = `export const relatedPostsQuery = \`*[
  _type == "post" &&
  defined(publishedAt) &&
  _id != $currentId &&
  references($categoryId)
] | order(publishedAt desc)[0...3]{
  _id, title, "slug": slug.current, excerpt, mainImage,
  "category": category->{title, "slug": slug.current}
}\`;`;
const newQuery = `export const relatedPostsQuery = \`*[
  _type == "post" &&
  defined(publishedAt) &&
  _id != $currentId &&
  (
    ($categoryId != "" && references($categoryId)) ||
    ($authorId != "" && references($authorId))
  )
] | order(publishedAt desc)[0...3]{
  _id, title, "slug": slug.current, excerpt, mainImage,
  "category": category->{title, "slug": slug.current}
}\`;`;

page = replaceOne(page, oldCall, newCall, "Related-post call");
page = replaceOne(page, oldSchema, newSchema, "Article schema");
queries = replaceOne(queries, oldQuery, newQuery, "Related-post query");

writeFileSync(p, page, "utf8");
writeFileSync(q, queries, "utf8");
console.log("SEO and internal-linking update applied.");
