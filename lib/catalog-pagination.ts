export const catalogPageSize = 9;

export type CatalogSearch = {
  page?: string | string[];
  q?: string | string[];
  magnet?: string | string[];
};

export function catalogPageCount(itemCount: number) {
  return Math.max(1, Math.ceil(itemCount / catalogPageSize));
}

function firstValue(value?: string | string[]) {
  return typeof value === "string" ? value : value?.[0];
}

export function canonicalCatalogPage(search: CatalogSearch, pageCount: number, showMagnetFilters: boolean) {
  const query = firstValue(search.q)?.slice(0, 80).trim();
  const magnet = firstValue(search.magnet);
  const filtered = showMagnetFilters && (magnet === "permanent" || magnet === "electromagnetic");
  const rawPage = firstValue(search.page)?.trim();
  if (query || filtered || !rawPage || !/^\d+$/.test(rawPage)) return 1;

  const page = Number(rawPage);
  return page > 1 && page <= pageCount ? page : 1;
}

export function catalogPageHref(path: string, query: string, page: number) {
  const params = new URLSearchParams(query);
  if (page === 1) params.delete("page");
  else params.set("page", String(page));
  const search = params.toString();
  return search ? path + "?" + search : path;
}
