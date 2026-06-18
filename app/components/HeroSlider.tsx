"use client";
// app/components/HeroSlider.tsx
// Pure presentation component — receives pre-fetched banners from the RSC.
// No loading states, no fetch, no useEffect for data.

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import type { Banner } from "./Hero";

// ─── Constants ────────────────────────────────────────────────────────────────
const SLIDE_INTERVAL = 5000; // ms between auto-advances
const TRANSITION_MS  = 650;  // must stay in sync with the CSS transition below

// ─── Chevron icons (inline — no extra icon lib import needed here) ────────────
function ChevronLeft() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  );
}
function ChevronRight() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  banners: Banner[];
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function HeroSlider({ banners }: Props) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const isAnimating = useRef(false);
  const count = banners.length;

  // ── Navigation ──────────────────────────────────────────────────────────────
  const goTo = useCallback(
    (index: number) => {
      if (isAnimating.current || index === current || count === 0) return;
      isAnimating.current = true;
      setCurrent(index);
      setTimeout(() => { isAnimating.current = false; }, TRANSITION_MS);
    },
    [current, count],
  );

  const next = useCallback(() => goTo((current + 1) % count), [current, count, goTo]);
  const prev = useCallback(() => goTo((current - 1 + count) % count), [current, count, goTo]);

  // ── Auto-play ────────────────────────────────────────────────────────────────
  // Single stable useEffect — `paused` and `next` are the only dependencies.
  // Re-creates the interval only when those change, not on every render.
  useEffect(() => {
    if (paused || count <= 1) return;
    const id = setInterval(next, SLIDE_INTERVAL);
    return () => clearInterval(id);
  }, [paused, next, count]);

  // ── Keyboard navigation ──────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft")  prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  // ── Empty state ──────────────────────────────────────────────────────────────
  if (count === 0) {
    return (
      <div className="relative w-full h-[45vh] md:h-screen bg-stone-100 flex items-center justify-center">
        <p className="text-stone-400 text-sm">No banners configured</p>
      </div>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <section
      aria-label="Hero banner"
      aria-roledescription="carousel"
      className="relative w-full h-[45vh] md:h-screen overflow-hidden bg-black select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/*
        ── Image layers ──────────────────────────────────────────────────────────
        All images are stacked. Active slide → opacity 1 + subtle slow Ken Burns.
        Others → opacity 0. Pure CSS transitions, zero JS animation frames.
      */}
      {banners.map((banner, i) => {
        const isActive = i === current;
        return (
          <div
            key={banner._id}
            aria-hidden={!isActive}
            className="absolute inset-0"
            style={{
              opacity: isActive ? 1 : 0,
              // Ken Burns: active image slowly zooms in over 8 s
              transform: isActive ? "scale(1.06)" : "scale(1)",
              transition: isActive
                ? `opacity ${TRANSITION_MS}ms ease-in-out, transform 8000ms ease-out`
                : `opacity ${TRANSITION_MS}ms ease-in-out, transform 0ms`,
              zIndex: isActive ? 2 : 1,
              willChange: "opacity, transform",
            }}
          >
            <Image
              src={banner.imageUrl}
              alt={banner.text ?? `Banner ${i + 1}`}
              fill
              // First slide is LCP — load eagerly; rest lazy
              priority={i === 0}
              loading={i === 0 ? "eager" : "lazy"}
              sizes="100vw"
              className="object-cover object-center"
              draggable={false}
            />
          </div>
        );
      })}

      {/* Gradient overlay — improves text legibility without heavy darkening */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background:
            "linear-gradient(to right, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.18) 55%, transparent 100%)",
        }}
      />

      {/* Text + CTA */}
      {banners[current]?.text && (
        <div className="absolute inset-0 z-20 flex items-center pointer-events-none">
          <div className="w-full max-w-[1300px] mx-auto px-6 sm:px-14">
            <div className="max-w-xl">
              <h1
                className="text-3xl sm:text-5xl md:text-6xl font-bold text-white leading-tight drop-shadow-lg mb-5"
                // Text fades in with the slide transition naturally via parent opacity
              >
                {banners[current].text}
              </h1>
              {banners[current].linkUrl && (
                <a
                  href={banners[current].linkUrl!}
                  className="pointer-events-auto inline-block bg-[#387b36] hover:bg-[#2d5e2b] text-white font-medium px-7 py-3 rounded-lg transition-colors duration-300 shadow-lg text-sm tracking-wide"
                >
                  Shop Now →
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Prev / Next arrows */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/25 hover:bg-black/50 backdrop-blur-sm text-white flex items-center justify-center transition-all duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/25 hover:bg-black/50 backdrop-blur-sm text-white flex items-center justify-center transition-all duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {count > 1 && (
        <div
          role="tablist"
          aria-label="Slide indicators"
          className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-30 flex gap-2 items-center"
        >
          {banners.map((_, i) => (
            <button
              key={i}
              role="tab"
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-selected={i === current}
              onClick={() => goTo(i)}
              className="transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
              style={{
                width:      i === current ? "28px" : "8px",
                height:     "8px",
                borderRadius: "4px",
                background: i === current ? "#387b36" : "rgba(255,255,255,0.45)",
                padding: 0,
                border: "none",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      )}

      {/* Progress bar — shows how far through the current slide's timer we are */}
      {count > 1 && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 z-30 h-0.5 bg-white/10"
        >
          <div
            className="h-full bg-[#387b36]"
            style={{
              width: `${((current + 1) / count) * 100}%`,
              transition: "width 400ms ease",
            }}
          />
        </div>
      )}
    </section>
  );
}