// TopProgressBar.tsx
// Thin top-of-page progress bar for Next.js route changes.
// Works with Next.js 13+ App Router.
//
// Add <TopProgressBar /> once in your root layout.tsx — done.

"use client";

import React, { useEffect, useState, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// ─── Bar component ────────────────────────────────────────────────────────────

interface TopProgressBarProps {
  color?: string;   // CSS color, default your brand purple
  height?: number;  // px, default 3
  speed?: number;   // ms between ticks, default 150
}

export const TopProgressBar: React.FC<TopProgressBarProps> = ({
  color = "#4318FF",
  height = 3,
  speed = 150,
}) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Fake increment — races toward 90%, then snaps to 100% when done
  const startProgress = () => {
    setVisible(true);
    setProgress(0);

    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return prev;
        }
        // Slows down as it approaches 90
        const increment = Math.random() * (90 - prev) * 0.08;
        return Math.min(prev + increment, 90);
      });
    }, speed);
  };

  const finishProgress = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setProgress(100);
    setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 400);
  };

  // Trigger on route change
  useEffect(() => {
    startProgress();
    return () => {
      finishProgress();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: `${height}px`,
        zIndex: 9999,
        pointerEvents: "none",
        backgroundColor: "transparent",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${progress}%`,
          backgroundColor: color,
          transition: progress === 100 ? "width 0.2s ease-out" : "width 0.1s linear",
          borderRadius: "0 2px 2px 0",
        }}
      />
    </div>
  );
};

// ─── Usage in app/layout.tsx ──────────────────────────────────────────────────
//
//  import { TopProgressBar } from "@/components/ui/TopProgressBar";
//  import { Suspense } from "react";
//
//  export default function RootLayout({ children }: { children: React.ReactNode }) {
//    return (
//      <html lang="en">
//        <body>
//          <Suspense fallback={null}>
//            <TopProgressBar />
//          </Suspense>
//          {children}
//        </body>
//      </html>
//    );
//  }
//
// Note: Suspense wrapper is required because useSearchParams() throws
// without it in the App Router.

// ─── Manual trigger (optional) ───────────────────────────────────────────────
// If you want to trigger the bar for data fetches (not just navigation),
// use the imperative API below instead of the route-based one.
//
//  export const progressBar = {
//    start: () => document.dispatchEvent(new Event("progress:start")),
//    done:  () => document.dispatchEvent(new Event("progress:done")),
//  };
//
//  Then listen inside TopProgressBar:
//    useEffect(() => {
//      document.addEventListener("progress:start", startProgress);
//      document.addEventListener("progress:done", finishProgress);
//      return () => {
//        document.removeEventListener("progress:start", startProgress);
//        document.removeEventListener("progress:done", finishProgress);
//      };
//    }, []);
//
//  Call in your Redux thunk or fetch handler:
//    progressBar.start();
//    await dispatch(getAllProductVariant({ ... }));
//    progressBar.done();