// app/components/HeroSkeleton.tsx
// Shown only during the server-side fetch (usually < 100 ms on a fast API).
// Matches the hero aspect ratio so there is zero layout shift.
export default function HeroSkeleton() {
  return (
    <div className="relative w-full h-[45vh] md:h-screen bg-stone-100 animate-pulse">
      {/* Faint gradient hint so it doesn't look broken */}
      <div className="absolute inset-0 bg-gradient-to-br from-stone-200 via-stone-100 to-stone-200" />
    </div>
  );
}