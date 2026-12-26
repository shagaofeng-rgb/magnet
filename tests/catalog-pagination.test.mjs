import test from "node:test";
import assert from "node:assert/strict";
import { canonicalCatalogPage, catalogPageCount, catalogPageHref } from "../lib/catalog-pagination.ts";

test("a canonical category lists a stable sequence of distinct pages", () => {
  const count = catalogPageCount(28);
  assert.equal(count, 4);
  assert.equal(canonicalCatalogPage({ page: "3" }, count, true), 3);
  assert.equal(canonicalCatalogPage({ page: "05" }, count, true), 1);
  assert.equal(canonicalCatalogPage({ page: "2junk" }, count, true), 1);
  assert.equal(canonicalCatalogPage({ page: "2", q: "RCYD" }, count, true), 1);
  assert.equal(canonicalCatalogPage({ page: "2", magnet: "permanent" }, count, true), 1);
  assert.equal(canonicalCatalogPage({ page: "2", magnet: "permanent" }, count, false), 2);
});

test("pagination preserves buyer filters and campaign parameters while the first page stays clean", () => {
  const path = "/en/products/conveyor-magnetic-separation";
  assert.equal(catalogPageHref(path, "", 2), path + "?page=2");
  assert.equal(catalogPageHref(path, "page=2", 1), path);
  assert.equal(catalogPageHref(path, "magnet=permanent&utm_source=partner&page=2", 1), path + "?magnet=permanent&utm_source=partner");
});
