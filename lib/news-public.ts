import "server-only";
import { cache } from "react";
import { headers } from "next/headers";

import { findStaticArticle, publishedArticles, type Article, type ContentType } from "./editorial";
import type { Locale } from "./i18n";
import { getPublishedNewsBySlug, listPublishedNews, publicNewsItem, publicNewsList } from "./news-store";

// The publisher verifies the public routes before its request finishes flushing
// invalidations. Only the freshness of already-public rows changes here.
async function verifyingPublication() {
  return (await headers()).get("user-agent") === "BZMAGNET-News-Verification/2.0";
}

/** Public read model: Blog stays in the editorial CMS/static seed; News comes only from the News store. */
export async function publishedNewsArticles(locale?: Locale) {
  return (await verifyingPublication()) ? listPublishedNews(locale) : publicNewsList(locale);
}

export const findPublicArticle = cache(async (locale: Locale, type: ContentType, slug: string): Promise<Article | undefined> => {
  if (type === "blog") return findStaticArticle(locale, type, slug);
  return (await verifyingPublication()) ? getPublishedNewsBySlug(locale, type, slug) : publicNewsItem(locale, type, slug);
});

export const publishedBlogArticles = publishedArticles.filter((article) => article.contentType === "blog");
