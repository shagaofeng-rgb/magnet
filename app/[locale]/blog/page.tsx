import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { isLocale, localePath } from "@/lib/i18n";
import { articlePath, editorialAssets, publishedArticles } from "@/lib/editorial";
import { alternates } from "@/lib/seo";
import { homeCopy, pageCopy } from "@/lib/site-copy";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = homeCopy[locale];
  return { title: { absolute: `${copy.blogHeading} | BZMAGNET` }, description: pageCopy[locale].blog, alternates: alternates(locale, "blog") };
}

export default async function Blog({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy=homeCopy[locale];
  const featured = publishedArticles.find((item) => item.locale === locale && item.contentType === "blog")
    ?? publishedArticles.find((item) => item.locale === "en" && item.contentType === "blog");
  return <>
    <PageHero eyebrow={copy.blogHeading} title={copy.blogHeading} intro={pageCopy[locale].blog}
      image="/media/editorial/blog-hub-process-planning.webp" ctaHref={localePath(locale, "request-quote")} ctaLabel={copy.requestQuote} />
    <div className="shell topic-grid">{copy.categories.map((topic) => <div key={topic.title}>{topic.title}</div>)}</div>
    <section className="editorial-section"><div className="shell">
      {featured ? <Link className="featured-guide" href={articlePath(featured)} hrefLang={featured.locale}><Image src={editorialAssets.guideHub.src} alt={editorialAssets.guideHub.alt} width={768} height={512}/><div><span>{featured.locale === locale ? copy.blogHeading : pageCopy[locale].englishGuide}</span><h2 lang={featured.locale}>{featured.title}</h2><p lang={featured.locale}>{featured.summary}</p><strong>{copy.viewBlog} →</strong></div></Link> : <div className="empty-state">{copy.noPublished}</div>}
      <div className="inline-cta"><span>{copy.checklistNote}</span><Link href={localePath(locale, "request-quote")}>{copy.requestQuote}</Link></div>
    </div></section>
  </>;
}
