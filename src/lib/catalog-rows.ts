import { cacheLife } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";
import type { ShapeVariant } from "@/components/product-shapes";

export interface CategoryRow {
  slug: string;
  label: string;
  description: string;
  icon: string;
  sort_order: number;
}

export interface ProductRow {
  id: string;
  category_slug: string;
  slug: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
  shape: string;
  accent_hex: string;
  shape_variant: ShapeVariant | null;
  /** Added by supabase/migrations/add-model-url.sql; undefined on older schemas. */
  model_url?: string | null;
}

export interface CatalogRows {
  categoryRows: CategoryRow[];
  productRows: ProductRow[];
}

// Raw DB rows only (no icon component references — those aren't serializable
// across a "use cache" boundary) so the network round-trip to Supabase can be
// cached and contribute to the prerendered static shell under Cache Components.
// The GitHub Pages build swaps this module for catalog-rows.static.ts (see next.config.ts).
export async function fetchCategoryRows(): Promise<CatalogRows | null> {
  "use cache";
  cacheLife("minutes");

  if (!isSupabaseConfigured()) return null;

  const supabase = createPublicClient();
  const [{ data: categoryRows, error: categoriesError }, { data: productRows, error: productsError }] =
    await Promise.all([
      supabase.from("categories").select("*").order("sort_order"),
      supabase.from("products").select("*").order("name"),
    ]);

  if (categoriesError || productsError || !categoryRows) {
    console.error("[catalog] Supabase read failed, falling back to static data:", categoriesError || productsError);
    return null;
  }

  return {
    categoryRows: categoryRows as CategoryRow[],
    productRows: (productRows ?? []) as ProductRow[],
  };
}
