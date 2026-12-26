import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { ProductCategoryCatalog } from "@/components/ProductCategoryCatalog";
import { canonicalCatalogPage, catalogPageCount, catalogPageHref, type CatalogSearch } from "@/lib/catalog-pagination";
import { families } from "@/lib/content";
import { isLocale, localePath, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import { findProductByLegacySlug, legacyCategoryPathForSlug, productPathFor, publicProducts } from "@/lib/product-model";
import { homeCopy } from "@/lib/site-copy";
import { uiCopy } from "@/lib/ui-copy";

export async function generateStaticParams() { return families.flatMap((family) => ["en", "es", "pt", "ar", "ru"].map((locale) => ({ locale, category: family.slug }))); }

type CategoryProps = {
  params: Promise<{ locale: string; category: string }>;
  searchParams: Promise<CatalogSearch>;
};

export async function generateMetadata({ params, searchParams }: CategoryProps): Promise<Metadata> {
  const { locale, category } = await params;
  if (!isLocale(locale)) return {};
  const family = families.find((item) => item.slug === category);
  if (!family) return { robots: { index: false, follow: true } };
  const familyIndex = families.findIndex((item) => item.key === family.key);
  const copy = homeCopy[locale];
  const title = copy.categories[familyIndex].title;
  const itemCount = publicProducts.filter((product) => product.familyId === family.key).length;
  const page = canonicalCatalogPage(await searchParams, catalogPageCount(itemCount), family.key === "conveyor");
  const location = catalogPageHref("products/" + family.slug, "", page);
  return { title: { absolute: title + " | BZMAGNET" }, description: copy.categories[familyIndex].description, alternates: alternates(locale, location) };
}

export default async function Family({ params }: { params: Promise<{ locale: string; category: string }> }) {
  const { locale, category } = await params;
  if (!isLocale(locale)) notFound();
  const family = families.find((item) => item.slug === category);
  if (!family) {
    const mappedCategory = legacyCategoryPathForSlug(category);
    if (mappedCategory) permanentRedirect(`/${locale}/products/${mappedCategory}`);
    const legacyProduct = findProductByLegacySlug(locale as Locale, category);
    if (legacyProduct) permanentRedirect(productPathFor(locale as Locale, legacyProduct));
    notFound();
  }
  const copy = homeCopy[locale];
  const familyIndex = families.findIndex((item) => item.key === family.key);
  const items = publicProducts.filter((product) => product.familyId === family.key);
  if (!items.length) notFound();
  const images: Record<string, string> = {
    conveyor: "/media/generated/category-conveyor-context.webp",
    minerals: "/media/generated/category-mineral-bulk-context.webp",
    recycling: "/media/generated/category-recycling-sorting-context.webp",
    process: "/media/generated/category-process-flow-context.webp",
  };
  const categoryPath = localePath(locale, "products/" + family.slug);
  const catalogItems = items.map((product) => {
    const image = product.media[0];
    return {
      id: product.id,
      title: product.locale[locale].title,
      summary: product.locale[locale].summary,
      model: product.model || undefined,
      productType: product.productType,
      image: image.src,
      alt: image.alt[locale],
      href: productPathFor(locale, product),
    };
  });
  return <>
    <PageHero eyebrow={copy.browseTitle} title={copy.categories[familyIndex].title} intro={copy.categories[familyIndex].description}
      image={images[family.key]} ctaHref={localePath(locale, "request-quote")} ctaLabel={uiCopy[locale].footer.quote} />
    <section className="section catalog-section" id="catalog"><div className="shell">
      <ProductCategoryCatalog locale={locale} path={categoryPath} items={catalogItems} showMagnetFilters={family.key === "conveyor"} />
    </div></section>
  </>;
}
