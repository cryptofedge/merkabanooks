import type { CatalogRows } from "./catalog-rows";

// GitHub Pages stand-in for catalog-rows.ts: the static export has no Cache
// Components, so the catalog always comes from the built-in data in categories.ts.
export async function fetchCategoryRows(): Promise<CatalogRows | null> {
  return null;
}
