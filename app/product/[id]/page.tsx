// app/product/[id]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import ProductPageClient from "@/app/components/ProductPageClient";
import ProductPageSkeleton from "@/app/components/ProductPageSkeleton";
import { IProduct } from "@/lib/redux/types/product.type";

interface Props {
  params: Promise<{ id: string }>;
}

// ─── Server-side fetch for metadata only ─────────────────────────────────────
// We only fetch here for SEO metadata. The client component fetches via Redux
// (matching your working pattern). If your API is fast you can also pass data
// down as a prop later — but this unblocks you right now.
async function fetchProductMeta(id: string): Promise<IProduct | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";
    const res = await fetch(`${baseUrl}/api/v1/product/public/${id}`, {
      next: { revalidate: 60, tags: [`product-${id}`] },
    });
    if (!res.ok) return null;
    const json = await res.json();
    // Handles both { data: IProduct } and { data: { product: IProduct } }
    return (json?.data?.product ?? json?.data) as IProduct | null;
  } catch {
    return null;
  }
}

// ─── Dynamic metadata (SEO) ───────────────────────────────────────────────────
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductMeta(id);

  if (!product) {
    return {
      title: "Product not found | Rupbaan",
      description: "This product could not be found.",
    };
  }

  const categoryName =
    product.category_id && typeof product.category_id === "object"
      ? product.category_id.name
      : "";
  const ogImage = product.images?.[0] ?? "";

  return {
    title: `${product.name}${categoryName ? ` – ${categoryName}` : ""} | Rupbaan`,
    description: product.description
      ? product.description.slice(0, 160)
      : `Buy ${product.name} at Rupbaan. Fast delivery across Bangladesh.`,
    openGraph: {
      title: product.name,
      description: product.description?.slice(0, 160) ?? "",
      images: ogImage ? [{ url: ogImage, width: 800, height: 1000 }] : [],
      type: "website",
    },
    alternates: { canonical: `/product/${id}` },
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function ProductDetails({ params }: Props) {
  const { id } = await params;
  return (
    <Suspense fallback={<ProductPageSkeleton />}>
      <ProductPageClient id={id} />
    </Suspense>
  );
}