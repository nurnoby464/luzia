"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import DefaultCompanyLogo from "./DefaultCompanyLogo";
import { useAppSelector } from "@/lib/redux/hook";
import { selectCompany } from "@/lib/redux/slices/authSlice";

const Footer = () => {
  const company = useAppSelector(selectCompany);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  return (
    <footer style={styles.footer}>
      <div style={styles.noise} />

      <div style={styles.container}>
        {/* Top row */}
        <div className="flex justify-center text-black items-center gap-2 md:gap-4">
          <div className="flex flex-col md:flex-row justify-center md:items-center items-start gap-3 md:gap-4 text-xs md:text-sm">
            <Link
              href="#"
              className="hover:opacity-60 transition-opacity tracking-wide"
            >
              Home
            </Link>
            <Link
              href="#"
              className="hover:opacity-60 transition-opacity tracking-wide"
            >
              Woman
            </Link>
            <Link
              href="#"
              className="hover:opacity-60 transition-opacity tracking-wide"
            >
              Man
            </Link>
          </div>

         <div className="relative w-20 h-20 md:w-24 md:h-24">
  {!mounted ? (
    <DefaultCompanyLogo />
  ) : company?.logo ? (
    <Image
      src={company.logo}
      alt="Company Logo"
      fill
      sizes="96px"
      priority
      className="rounded-full object-cover"
    />
  ) : (
    <DefaultCompanyLogo />
  )}
</div>

          <div className="flex flex-col md:flex-row justify-center items-center gap-3 md:gap-4 text-xs md:text-sm">
            <Link
              href="#"
              className="hover:opacity-60 transition-opacity tracking-wide"
            >
              Handicraft
            </Link>
            <Link
              href="#"
              className="hover:opacity-60 transition-opacity tracking-wide"
            >
              Home decor
            </Link>
            <Link
              href="#"
              className="hover:opacity-60 transition-opacity tracking-wide"
            >
              New Arrival's
            </Link>
          </div>
        </div>

        {/* Divider */}
        <div style={styles.divider} />

        {/* Bottom */}
        <div
          style={styles.bottom}
          className="flex justify-between items-center w-full"
        >
          {/* Left */}
          <div className="flex-1 text-left">
            <p style={styles.copy} className="text-[8px] sm:text-xs md:text-sm">
              © {new Date().getFullYear()}{" "}
              <span className="font-bold uppercase text-[#cb393d]">
                {company?.company_name}
              </span>
              . All Rights Reserved.
            </p>
          </div>

          {/* Right */}
          <div className="flex-1 flex justify-end">
            <p style={styles.copy} className="text-[8px] sm:text-xs md:text-sm">
              <span className="flex items-center gap-1">
                Powered by
                <Image
                  src="/ICICILE.png"
                  alt="Icicle Logo"
                  width={14}
                  height={14}
                  loading="lazy"
                  className="sm:w-4 sm:h-4"
                  style={{ objectFit: "contain" }}
                />
                <a
                  href="https://iciclecorporation.com/"
                  style={styles.legalLink}
                >
                  <span className="font-bold text-[#17588f]">
                    Icicle Corporation
                  </span>
                </a>
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* CSS */}
      <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;700;800&family=DM+Mono:ital,wght@0,400;1,400&display=swap');

                .footer-link {
                    color: #000;
                    text-decoration: none;
                    transition: all 0.2s ease;
                    letter-spacing: 0.04em;
                }

                .footer-link:hover {
                    color: #cb393d;
                    opacity: 0.8;
                }
            `}</style>
    </footer>
  );
};

const styles: Record<string, React.CSSProperties> = {
  footer: {
    position: "relative",
    background: "#ffffff",
    borderTop: "1px solid rgba(0,0,0,0.08)",
    overflow: "hidden",
    fontFamily: "'Syne', sans-serif",
  },
  noise: {
    position: "absolute",
    inset: 0,
    opacity: 0.02,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
    pointerEvents: "none",
  },
  container: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "18px 32px 32px",
  },
  top: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  brand: {
    display: "flex",
    alignItems: "center",
  },
  divider: {
    height: 1,
    background:
      "linear-gradient(90deg, rgba(232,255,71,0.25) 0%, rgba(0,0,0,0.08) 40%, transparent 100%)",
    marginBottom: 10,
  },
  bottom: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
  },
  copy: {
    margin: 0,
    fontSize: 12,
    color: "rgba(0,0,0,0.5)",
    fontFamily: "'DM Mono', monospace",
  },
  legal: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
    marginTop: 2,
    paddingBottom: 2,
  },
  legalLink: {
    color: "rgba(0,0,0,0.5)",
    textDecoration: "none",
    fontSize: 12,
    transition: "color 0.2s",
  },
};

export default Footer;
