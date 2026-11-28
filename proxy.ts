import { NextRequest, NextResponse } from "next/server";
import { isLocale, localePath, locales } from "@/lib/i18n";
const blockedCountries = new Set(["CN", "IN"]);
function secure(response: NextResponse) {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Content-Security-Policy", "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'");
  return response;
}
function blockedResponse() {
  return secure(new NextResponse("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex\"><title>Access unavailable</title></head><body><main><h1>Access unavailable</h1><p>This website is not available in your region.</p></main></body></html>", { status: 403, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } }));
}
function redirectPath(request: NextRequest, pathname: string, canonicalHost = false) {
  const destination = request.nextUrl.clone();
  destination.pathname = pathname;
  if (canonicalHost) {
    destination.hostname = "bzmagnet.com";
    destination.port = "";
  }
  return secure(NextResponse.redirect(destination, 308));
}

async function historicalCatalogPath(pathname: string) {
  const match = pathname.match(/^\/([^/]+)\/products\/(?:(category)\/)?([^/]+)$/);
  if (!match) return;
  const [, locale, categoryPrefix, slug] = match;
  if (!isLocale(locale)) return;
  const { findProductByLegacySlug, legacyCategoryPathForSlug, productCategorySlugs, productPathFor } = await import("@/lib/product-model");
  if (!categoryPrefix && Object.values(productCategorySlugs).includes(slug)) return;
  const category = legacyCategoryPathForSlug(slug);
  if (typeof category === "string") return localePath(locale, `products/${category}`);
  const product = findProductByLegacySlug(locale, slug);
  if (product) return productPathFor(locale, product);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestHost = request.headers.get("host")?.split(":")[0].toLowerCase();
  const oldContact = pathname.match(/^\/(?:(en|es|pt|ar|ru)\/)?contact\/?$/);
  const contactPath = oldContact ? `/${oldContact[1] || "en"}/about-contact` : undefined;
  const oldAbout = pathname.match(/^\/(en|es|pt|ar|ru|fr)\/about$/);
  const aboutPath = oldAbout ? `/${oldAbout[1] === "fr" ? "en" : oldAbout[1]}/about-contact` : undefined;

  // Resolve known aliases before redirecting from www so each goes straight
  // to its current page without losing enquiry or campaign parameters.
  if (request.nextUrl.hostname === "www.bzmagnet.com" || requestHost === "www.bzmagnet.com") {
    const target = contactPath ?? aboutPath ?? (pathname === "/" ? "/en" : await historicalCatalogPath(pathname) ?? pathname);
    return redirectPath(request, target, true);
  }
  if (contactPath) return redirectPath(request, contactPath);
  // A small number of legacy crawls accidentally treated the old hostname as
  // a pathname. Repair that malformed form once instead of creating a 404.
  const embeddedHost = pathname.match(/^\/(?:www\.)?bzmagnet\.com(\/.*)?$/i);
  if (embeddedHost) {
    const canonical = request.nextUrl.clone();
    canonical.pathname = embeddedHost[1] || "/";
    return secure(NextResponse.redirect(canonical, 308));
  }
  // French was retired before the current five-language site was published.
  // The former About page has one clear, equivalent English destination.
  if (pathname === "/fr/about" && aboutPath) return redirectPath(request, aboutPath);
  // These routes authenticate in their own server handlers. All public routes remain geo-blocked.
  const protectedAdminAccess = pathname === "/admin/login" || pathname === "/admin/bzmagnet" || pathname.startsWith("/admin/bzmagnet/");
  const protectedSync = pathname === "/api/admin/search-console/sync" || pathname === "/api/admin/search-console/inspect";
  // Search-engine discovery files must remain fetchable even where normal
  // visitor access is geo-restricted. This does not expose public page content.
  const crawlerResource = ["/robots.txt", "/sitemap.xml", "/sitemap-index.xml", "/news-sitemap.xml", "/news/rss.xml"].includes(pathname);
  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase();
  if (country && blockedCountries.has(country) && !protectedAdminAccess && !protectedSync && !crawlerResource) return blockedResponse();
  if (pathname === "/") return redirectPath(request, "/en");
  if (aboutPath) return redirectPath(request, aboutPath);
  const catalogPath = await historicalCatalogPath(pathname);
  if (catalogPath) return redirectPath(request, catalogPath);
  // Public pages have one slashless canonical URL. Preserve query strings while
  // normalising accidental trailing slashes in a single redirect.
  if (pathname.length > 1 && pathname.endsWith("/") && !pathname.startsWith("/api/")) {
    const canonical = request.nextUrl.clone();
    canonical.pathname = pathname.slice(0, -1);
    return secure(NextResponse.redirect(canonical, 308));
  }
  const first = pathname.split("/")[1];
  if (!locales.includes(first as never) && !pathname.startsWith("/admin") && !pathname.startsWith("/api") && !pathname.includes(".")) return secure(NextResponse.redirect(new URL(`/en${pathname}`, request.url), 308));
  const requestHeaders = new Headers(request.headers);
  if (locales.includes(first as never)) requestHeaders.set("x-bzmagnet-locale", first);
  else requestHeaders.delete("x-bzmagnet-locale");
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return secure(response);
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico).*)"]};
