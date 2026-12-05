import {
  Baby,
  BedDouble,
  Building2,
  Home,
  Lamp,
  Lock,
  Shirt,
  Sofa,
  SprayCan,
  Tag,
  Tv,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { CATEGORIES as STATIC_CATEGORIES, type Category, type Product } from "@/lib/categories";
import { fetchCategoryRows, type ProductRow } from "@/lib/catalog-rows";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";
import type { ShapeKind } from "@/components/product-shapes";

const ICONS: Record<string, LucideIcon> = {
  UtensilsCrossed,
  Sofa,
  Baby,
  BedDouble,
  Home,
  Building2,
  Tv,
  Shirt,
  Lamp,
  Lock,
  SprayCan,
  Tag,
};

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    price: row.price,
    description: row.description,
    image: row.image_url,
    shape: row.shape as ShapeKind,
    accentHex: row.accent_hex,
    shapeVariant: row.shape_variant ?? undefined,
    modelUrl: row.model_url || undefined,
  };
}

async function fetchFromSupabase(): Promise<Category[] | null> {
  const rows = await fetchCategoryRows();
  if (!rows) return null;

  return rows.categoryRows.map((row) => ({
    slug: row.slug,
    label: row.label,
    description: row.description,
    icon: ICONS[row.icon] ?? Tag,
    products: rows.productRows
      .filter((p) => p.category_slug === row.slug)
      .map(mapProduct),
  }));
}

/** All categories + products. Reads from Supabase when configured, otherwise the static seed data. */
export async function getCategories(): Promise<Category[]> {
  const fromDb = await fetchFromSupabase();
  return fromDb ?? STATIC_CATEGORIES;
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug);
}

export async function getProductById(id: string): Promise<(Product & { id: string; categorySlug: string }) | undefined> {
  if (!isSupabaseConfigured()) return undefined;
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("products").select("*").eq("id", id).single();
  if (error || !data) return undefined;
  const row = data as ProductRow;
  return { ...mapProduct(row), id: row.id, categorySlug: row.category_slug };
}
