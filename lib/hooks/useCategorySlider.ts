"use client";

import { useState, useEffect } from "react";
import {
  GetPublicAllCategoryAPI,
  GetPublicCategoryTreeAPI,
} from "@/lib/redux/services/categoryService";
import type { ICategory } from "@/lib/redux/types/category.type";

// ─── Emoji map for known category names ───────────────────────────────────────
const CATEGORY_EMOJI_MAP: Record<string, string> = {
  saree: "👗",
  polo: "👕",
  shirt: "👔",
  panjabi: "🧣",
  tshirt: "👕",
  "t-shirt": "👕",
  trouser: "👖",
  pant: "👖",
  kurti: "👘",
  frock: "👗",
  "co-ords": "🧥",
  jacket: "🧥",
  "wall-art": "🖼️",
  "wall art": "🖼️",
  lighting: "💡",
  basket: "🧺",
  "wood-craft": "🪵",
  "wood craft": "🪵",
  "bamboo-crafts": "🎍",
  "bamboo crafts": "🎍",
  handicraft: "🎨",
  jewelry: "💍",
  bag: "👜",
  shoes: "👟",
  accessories: "🎀",
};

// ─── Gradient map for category ancestor context ───────────────────────────────
const GRADIENT_MAP: Record<string, string> = {
  gurments: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  women: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  men: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  handicraft: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "home-decor": "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  default: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SliderCategory {
  _id: string;
  name: string;
  slug: string;
  image: string | null;
  emoji: string | null; // fallback level 1
  gradient: string; // fallback level 2
  route: string; // /product-category/gurments/men/polo?id=...
  depth: number;
  ancestors: Array<{ _id: string; name: string; depth: number }>;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getEmoji(name: string, slug: string): string | null {
  const key = name.toLowerCase();
  const slugKey = slug.toLowerCase();
  return CATEGORY_EMOJI_MAP[key] ?? CATEGORY_EMOJI_MAP[slugKey] ?? null;
}

function getGradient(
  ancestors: Array<{ _id: string; name: string; depth: number }>,
  slug: string,
): string {
  // try ancestors from deepest to shallowest
  for (let i = ancestors.length - 1; i >= 0; i--) {
    const key = ancestors[i].name.toLowerCase();
    if (GRADIENT_MAP[key]) return GRADIENT_MAP[key];
  }
  // try self slug
  if (GRADIENT_MAP[slug.toLowerCase()]) return GRADIENT_MAP[slug.toLowerCase()];
  return GRADIENT_MAP.default;
}

function buildRoute(category: ICategory): string {
  const segments: string[] = [];

  // add ancestors slugs in order (depth 0 first)
  if (category.ancestors && category.ancestors.length > 0) {
    const sorted = [...category.ancestors].sort((a, b) => a.depth - b.depth);
    sorted.forEach((a) =>
      segments.push(a.name.toLowerCase().replace(/\s+/g, "-")),
    );
  }

  // add self slug
  segments.push(category.slug);

  return `/category-products/${segments.join("/")}?id=${category._id}`;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseCategorySliderResult {
  categories: SliderCategory[];
  loading: boolean;
  error: string | null;
}

export function useCategorySlider(): UseCategorySliderResult {
  const [categories, setCategories] = useState<SliderCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);

        // fetch all categories, filter leaf ones on frontend
        const res = await GetPublicCategoryTreeAPI(undefined);
        if (cancelled) return;
        const allCategories: ICategory[] = res?.data ?? [];

        // ── filter: only leaf categories (no children) ─────────────────────
        const leafCategories = allCategories.filter(
          (cat) => cat.hasChildren === false,
        );

        // ── map to SliderCategory ──────────────────────────────────────────
        const mapped: SliderCategory[] = leafCategories.map((cat) => {
          const ancestors =
            (cat.ancestors as Array<{
              _id: string;
              name: string;
              depth: number;
            }>) ?? [];
          return {
            _id: cat._id,
            name: cat.name,
            slug: cat.slug,
            image: cat.image ?? null,
            emoji: cat.image ? null : getEmoji(cat.name, cat.slug),
            gradient: getGradient(ancestors, cat.slug),
            route: buildRoute(cat),
            depth: cat.depth,
            ancestors,
          };
        });

        setCategories(mapped);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load categories",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  return { categories, loading, error };
}
