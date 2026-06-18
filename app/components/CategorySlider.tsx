"use client";

import { useEffect, useRef, useState, useCallback, useMemo, memo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  useCategorySlider,
  type SliderCategory,
} from "@/lib/hooks/useCategorySlider";

// ─── Constants ────────────────────────────────────────────────────────────────

const ITEMS_PER_VIEW        = 6;
const MOBILE_ITEMS_PER_VIEW = 3;
const SLIDE_INTERVAL        = 2500;
const TRANSITION_DURATION   = 500;

// ─── Fallback Visual ──────────────────────────────────────────────────────────

function CategoryFallback({
  emoji,
  gradient,
  name,
  size,
}: {
  emoji: string | null;
  gradient: string;
  name: string;
  size: number;
}) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: gradient,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {emoji ? (
        <span style={{ fontSize: size * 0.38 }}>{emoji}</span>
      ) : (
        <span
          style={{
            fontSize: size * 0.38,
            fontWeight: 700,
            color: "white",
            letterSpacing: "-0.02em",
          }}
        >
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SliderSkeleton({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? MOBILE_ITEMS_PER_VIEW + 1 : ITEMS_PER_VIEW + 2;
  const circleSize = isMobile ? 85 : 115;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: isMobile ? 12 : 16,
        padding: isMobile ? "0 12px" : "0 20px",
        overflow: "hidden",
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              width: circleSize,
              height: circleSize,
              borderRadius: "50%",
              background:
                "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
              backgroundSize: "200% 100%",
              animation: "shimmer 1.5s infinite",
            }}
          />
          <div
            style={{
              width: circleSize * 0.7,
              height: 10,
              borderRadius: 4,
              background:
                "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
              backgroundSize: "200% 100%",
              animation: "shimmer 1.5s infinite",
            }}
          />
        </div>
      ))}
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

// ─── Slider Label ─────────────────────────────────────────────────────────────

function SliderLabel({ isMobile }: { isMobile: boolean }) {
  return (
    <div
      className="flex-shrink-0 flex items-center justify-center"
      style={{
        background: "#1c1c1c",
        minWidth: isMobile ? "auto" : "300px",
        paddingLeft: "28px",
        paddingRight: isMobile ? "28px" : "88px",
        clipPath: isMobile
          ? undefined
          : "polygon(0 0, 100% 0, 45% 100%, 0 100%)",
      }}
    >
      <h2
        className="text-white"
        style={{
          fontSize: isMobile ? "1.1rem" : "1.5rem",
          lineHeight: 1.3,
          margin: 0,
          whiteSpace: "pre-line",
        }}
      >
        {isMobile ? "New Arrivals" : "New \nArrivals"}
      </h2>
    </div>
  );
}

// ─── CategoryCard ─────────────────────────────────────────────────────────────

const CategoryCard = memo(function CategoryCard({
  cat,
  isMobile,
  totalCount,
  isVisible,
  onCardClick,
}: {
  cat: SliderCategory;
  isMobile: boolean;
  totalCount: number;
  isVisible: boolean; // first N cards load eagerly
  onCardClick: (cat: SliderCategory) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError]   = useState(false);
  const circleSize = isMobile ? 85 : 115;
  const showFallback = !cat.image || imgError;

  const handleClick = useCallback(() => {
    onCardClick(cat);
  }, [cat, onCardClick]);

  return (
    <div
      onClick={handleClick}
      className="flex flex-col items-center justify-center flex-shrink-0 cursor-pointer"
      style={{
        width: `${100 / totalCount}%`,
        padding: isMobile ? "0 6px" : "0 10px",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        style={{
          width: circleSize,
          height: circleSize,
          borderRadius: "50%",
          overflow: "hidden",
          border: hovered ? "2.5px solid #387b36" : "2.5px solid #d8d0ca",
          boxShadow: hovered
            ? "0 4px 16px rgba(56,123,54,0.18)"
            : "0 2px 10px rgba(0,0,0,0.09)",
          transition: "border 0.25s ease, box-shadow 0.25s ease",
          flexShrink: 0,
        }}
      >
        {showFallback ? (
          <CategoryFallback
            emoji={cat.emoji}
            gradient={cat.gradient}
            name={cat.name}
            size={circleSize}
          />
        ) : (
          <Image
            src={cat.image!}
            alt={cat.name}
            width={circleSize}
            height={circleSize}
            // ✅ Cloudinary already optimizes — skip Next.js proxy
            unoptimized
            // ✅ First visible cards load immediately, rest lazy
            loading={isVisible ? "eager" : "lazy"}
            onError={() => setImgError(true)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.4s ease",
              transform: hovered ? "scale(1.15)" : "scale(1)",
            }}
          />
        )}
      </div>

      <p
        className="text-center font-semibold"
        style={{
          fontSize: isMobile ? "0.55rem" : "0.62rem",
          color: hovered ? "#387b36" : "#333",
          marginTop: "7px",
          letterSpacing: "0.10em",
          whiteSpace: "nowrap",
          transition: "color 0.25s ease",
          textTransform: "uppercase",
        }}
      >
        {cat.name}
      </p>
    </div>
  );
});

// ─── CategorySlider ───────────────────────────────────────────────────────────

export default function CategorySlider() {
  const router  = useRouter();
  const { categories: baseCategories, loading, error } = useCategorySlider();

  // ✅ Memoized — not recreated on every render
  const CATEGORIES = useMemo(
    () => [...baseCategories, ...baseCategories],
    [baseCategories],
  );

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [translateX, setTranslateX]           = useState(0);
  const [isMobile, setIsMobile]               = useState(false);

  const itemWidthRef     = useRef(0);
  const containerRef     = useRef<HTMLDivElement>(null);
  const indexRef         = useRef(0);
  const transitioningRef = useRef(false);
  const autoPlayRef      = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Detect mobile ───────────────────────────────────────────────────────────
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const itemsPerView = isMobile ? MOBILE_ITEMS_PER_VIEW : ITEMS_PER_VIEW;

  // ── Measure item width ──────────────────────────────────────────────────────
  const updateWidth = useCallback(() => {
    if (containerRef.current) {
      itemWidthRef.current = containerRef.current.clientWidth / itemsPerView;
    }
  }, [itemsPerView]);

  useEffect(() => {
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [updateWidth]);

  // ── Slide logic ─────────────────────────────────────────────────────────────
  const slideTo = useCallback(
    (nextIndex: number) => {
      if (transitioningRef.current) return;
      transitioningRef.current = true;
      setIsTransitioning(true);
      setTranslateX(-(nextIndex * itemWidthRef.current));
      indexRef.current = nextIndex;

      setTimeout(() => {
        if (nextIndex >= baseCategories.length) {
          setIsTransitioning(false);
          setTranslateX(0);
          indexRef.current = 0;
        } else if (nextIndex < 0) {
          const last = baseCategories.length - 1;
          setIsTransitioning(false);
          setTranslateX(-(last * itemWidthRef.current));
          indexRef.current = last;
        } else {
          setIsTransitioning(false);
        }
        transitioningRef.current = false;
      }, TRANSITION_DURATION);
    },
    [baseCategories.length],
  );

  // ── Auto-play ───────────────────────────────────────────────────────────────
  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    autoPlayRef.current = setInterval(() => {
      slideTo(indexRef.current + 1);
    }, SLIDE_INTERVAL);
  }, [slideTo]);

  useEffect(() => {
    if (baseCategories.length === 0) return;
    startAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [startAutoPlay, baseCategories.length]);

  // ── Reset position when categories load ────────────────────────────────────
  useEffect(() => {
    setTranslateX(0);
    indexRef.current = 0;
  }, [baseCategories.length]);

  // ✅ Stable callback — memo works correctly now
  const handleCardClick = useCallback(
    (cat: SliderCategory) => {
      router.push(cat.route);
    },
    [router],
  );

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: isMobile ? "140px" : "190px",
          background: "#ffffff",
          overflow: "hidden",
        }}
      >
        {!isMobile && <SliderLabel isMobile={false} />}
        <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
          <SliderSkeleton isMobile={isMobile} />
        </div>
      </div>
    );
  }

  // ── Error / empty ───────────────────────────────────────────────────────────
  if (error || baseCategories.length === 0) return null;

  // ── Mobile layout ───────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <div style={{ background: "#ffffff", width: "100%" }}>
        <div
          style={{
            background: "#1c1c1c",
            padding: "10px 20px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <h2
            className="text-white"
            style={{ fontSize: "1.1rem", lineHeight: 1.3, margin: 0 }}
          >
            New Arrivals
          </h2>
        </div>

        <div
          ref={containerRef}
          style={{
            overflow: "hidden",
            width: "100%",
            height: "140px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <div
            className="flex items-center h-full"
            style={{
              transform: `translateX(${translateX}px)`,
              transition: isTransitioning
                ? `transform ${TRANSITION_DURATION}ms ease`
                : "none",
              width: `${(CATEGORIES.length / MOBILE_ITEMS_PER_VIEW) * 100}%`,
            }}
          >
            {CATEGORIES.map((cat, index) => (
              <CategoryCard
                key={`${cat._id}-${index}`}
                cat={cat}
                isMobile={true}
                totalCount={CATEGORIES.length}
                isVisible={index < MOBILE_ITEMS_PER_VIEW}
                onCardClick={handleCardClick}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Desktop layout ──────────────────────────────────────────────────────────
  return (
    <div
      className="flex w-full overflow-hidden"
      style={{ height: "190px", background: "#ffffff", position: "relative" }}
    >
      <SliderLabel isMobile={false} />

      <div ref={containerRef} className="relative overflow-hidden flex-1">
        <div
          className="flex items-center h-full"
          style={{
            transform: `translateX(${translateX}px)`,
            transition: isTransitioning
              ? `transform ${TRANSITION_DURATION}ms ease`
              : "none",
            width: `${(CATEGORIES.length / ITEMS_PER_VIEW) * 100}%`,
          }}
        >
          {CATEGORIES.map((cat, index) => (
            <CategoryCard
              key={`${cat._id}-${index}`}
              cat={cat}
              isMobile={false}
              totalCount={CATEGORIES.length}
              isVisible={index < ITEMS_PER_VIEW}
              onCardClick={handleCardClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
}