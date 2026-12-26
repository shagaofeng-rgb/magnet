"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { catalogPageCount, catalogPageHref, catalogPageSize } from "@/lib/catalog-pagination";
import type { Locale } from "@/lib/i18n";
import { ProductPhoto } from "./ProductPhoto";

export type CatalogItem = {
  id: string;
  title: string;
  summary: string;
  model?: string;
  productType: string;
  image: string;
  alt: string;
  href: string;
};

const copy: Record<Locale, { search: string; all: string; permanent: string; electromagnetic: string; empty: string; previous: string; next: string; view: string; page: string }> = {
  en: { search: "Search models", all: "All equipment", permanent: "Permanent", electromagnetic: "Electromagnetic", empty: "No published products match this search.", previous: "Previous", next: "Next", view: "View product", page: "Page" },
  es: { search: "Buscar modelos", all: "Todos los equipos", permanent: "Permanente", electromagnetic: "Electromagnético", empty: "No hay productos publicados que coincidan.", previous: "Anterior", next: "Siguiente", view: "Ver producto", page: "Página" },
  pt: { search: "Pesquisar modelos", all: "Todos os equipamentos", permanent: "Permanente", electromagnetic: "Eletromagnético", empty: "Nenhum produto publicado corresponde à pesquisa.", previous: "Anterior", next: "Próxima", view: "Ver produto", page: "Página" },
  ar: { search: "ابحث عن الطراز", all: "جميع المعدات", permanent: "دائم", electromagnetic: "كهرومغناطيسي", empty: "لا توجد منتجات منشورة تطابق البحث.", previous: "السابق", next: "التالي", view: "عرض المنتج", page: "صفحة" },
  ru: { search: "Поиск моделей", all: "Все оборудование", permanent: "Постоянный", electromagnetic: "Электромагнитный", empty: "Опубликованные продукты по запросу не найдены.", previous: "Назад", next: "Далее", view: "Открыть продукт", page: "Страница" },
};

export function ProductCategoryCatalog({ locale, path, items, showMagnetFilters = false }: {
  locale: Locale;
  path: string;
  items: CatalogItem[];
  showMagnetFilters?: boolean;
}) {
  const params = useSearchParams();
  const query = params.get("q")?.slice(0, 80) || "";
  const magnet = showMagnetFilters ? params.get("magnet") : null;
  const filter = magnet === "permanent" || magnet === "electromagnetic" ? magnet : "all";
  const t = copy[locale];
  const filtered = useMemo(() => items.filter((item) => {
    const matchesQuery = `${item.title} ${item.model || ""} ${item.summary}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    const matchesFilter = filter === "all" || item.productType.toLowerCase().includes(filter);
    return matchesQuery && matchesFilter;
  }), [items, query, filter]);
  const pageCount = catalogPageCount(filtered.length);
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1));
  const visible = filtered.slice((page - 1) * catalogPageSize, page * catalogPageSize);
  const hrefForPage = (target: number) => catalogPageHref(path, params.toString(), target) + "#catalog";
  function update(changes: Record<string, string>) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
  }

  return <>
    <div className="catalog-controls">
      {showMagnetFilters && <div className="catalog-chips" role="group" aria-label={t.all}>
        {(["all", "permanent", "electromagnetic"] as const).map((value) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => update({ magnet: value === "all" ? "" : value, page: "" })}>{t[value]}</button>)}
      </div>}
      <label className="catalog-search"><span className="sr-only">{t.search}</span><input type="search" value={query} maxLength={80} placeholder={t.search} onChange={(event) => update({ q: event.target.value, page: "" })} /></label>
    </div>
    {visible.length ? <div className="catalog-grid">{visible.map((item) => <article className="catalog-card" key={item.id}>
      <Link className="catalog-card-media" href={item.href}><ProductPhoto src={item.image} alt={item.alt} /></Link>
      <div className="catalog-card-body">{item.model && <span className="eyebrow">{item.model}</span>}<h2><Link href={item.href}>{item.title}</Link></h2><p>{item.summary}</p><Link className="card-link" href={item.href}>{t.view} <span aria-hidden="true">→</span></Link></div>
    </article>)}</div> : <div className="catalog-empty" role="status">{t.empty}</div>}
    {pageCount > 1 && <nav className="catalog-pagination" aria-label={t.page}>
      {page > 1 ? <Link className="catalog-page-link" href={hrefForPage(page - 1)} prefetch={false}>{t.previous}</Link> : <button type="button" disabled>{t.previous}</button>}
      <ul className="catalog-page-numbers">
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((target) => <li key={target}>
          {target === page ?
            <span className="catalog-page-link" aria-current="page" aria-label={t.page + " " + target}>{target}</span> :
            <Link className="catalog-page-link" href={hrefForPage(target)} aria-label={t.page + " " + target} prefetch={false}>{target}</Link>}
        </li>)}
      </ul>
      {page < pageCount ? <Link className="catalog-page-link" href={hrefForPage(page + 1)} prefetch={false}>{t.next}</Link> : <button type="button" disabled>{t.next}</button>}
    </nav>}
  </>;
}
