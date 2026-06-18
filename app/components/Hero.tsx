// app/components/Hero.tsx  ← Server Component (no "use client")
import { Suspense } from "react";
import HeroSlider from "./HeroSlider";
import HeroSkeleton from "./HeroSkeleton";

// ─── Types ────────────────────────────────────────────────────────────────────
export interface Banner {
  _id: string;
  text?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  active: boolean;
  order: number;
}

// ─── Server-side fetch ────────────────────────────────────────────────────────
async function fetchBanners(): Promise<Banner[]> {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";
  try {
    const res = await fetch(`${base}/banners/active`, {
      // ISR: revalidate every 5 minutes. No client fetch needed.
      // Call revalidateTag("banners") from your admin when banners change.
      next: { revalidate: 300, tags: ["banners"] },
    });
    if (!res.ok) return [];
    const json = await res.json();
    if (!json.success || !json.data?.length) return [];
    return [...json.data].sort((a: Banner, b: Banner) => a.order - b.order);
  } catch {
    return [];
  }
}

// ─── RSC wrapper ─────────────────────────────────────────────────────────────
// Suspense here means the rest of the page streams in immediately —
// the hero resolves server-side before HTML is sent, so no spinner needed.
async function HeroContent() {
  const banners = await fetchBanners();
  return <HeroSlider banners={banners} />;
}

export default function Hero() {
  return (
    <Suspense fallback={<HeroSkeleton />}>
      <HeroContent />
    </Suspense>
  );
}