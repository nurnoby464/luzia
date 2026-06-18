"use client";

import {
  Search,
  User,
  Heart,
  ShoppingCart,
  ChevronDown,
  Menu,
  X,
  LogIn,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import CartModal from "./CartModal";
import { getCart } from "@/lib/healper/cartItem";
import { useAppSelector } from "@/lib/redux/hook";
import { selectCompany, selectUser } from "@/lib/redux/slices/authSlice";
import DefaultCompanyLogo from "./DefaultCompanyLogo";
import CategoryDropdown from "./CategoryDropdown";

const categoryItems = [
  {
    id: "home-decor",
    label: "Home Decor",
    icon: "🏠",
    description: "new arrivals",
    gender: "home-decor",
    main: "cat-wall",
    sub: "cat-wall-art",
  },
  {
    id: "seasonal-blooms",
    label: "Gift Items",
    icon: "🌸",
    description: "Boishakh special",
    gender: "handicraft",
    main: "seasonal-blooms",
    sub: "cat-basket",
  },
  { id: "divider", label: "divider" },
  {
    id: "handloom",
    label: "Western",
    icon: "🧺",
    description: "ethically made",
    gender: "woman",
    main: "cat-western-wear",
    sub: "cat-fusion-tops",
  },
];

const navLinks = [
  { label: "Home", href: "/", scrollTarget: "hero" },
  { label: "Woman", href: "/", scrollTarget: "trending-women" },
  { label: "Man", href: "/", scrollTarget: "trending-men" },
  { label: "Handicraft", href: "/", scrollTarget: "Handi_craft" },
  { label: "Home Decor", href: "/", scrollTarget: "Home_decor" },
  { label: "New Arrivals", href: "/", scrollTarget: "New_arrivals" },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const leaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const user = useAppSelector(selectUser);
  const [mounted, setMounted] = useState(false);

  const company = useAppSelector(selectCompany);

  // ✅ Sync cart count
  useEffect(() => {
    const syncCount = () => {
      const total = getCart().reduce((sum, i) => sum + i.quantity, 0);
      setCartCount(total);
    };
    syncCount();
    window.addEventListener("storage", syncCount);
    window.addEventListener("cart-updated", syncCount);
    return () => {
      window.removeEventListener("storage", syncCount);
      window.removeEventListener("cart-updated", syncCount);
    };
  }, []);

  // ✅ Handle scrollTo query param navigation
  const searchParams = useSearchParams();

  useEffect(() => {
    if (pathname !== "/") return;

    const scrollTarget = searchParams.get("scrollTo");
    if (!scrollTarget) return;

    let attempts = 0;
    const maxAttempts = 20;

    const tryScroll = setInterval(() => {
      const element = document.getElementById(scrollTarget);
      if (element) {
        clearInterval(tryScroll);
        element.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => {
          router.replace("/", { scroll: false }); // scroll: false prevents Next.js from scrolling to top
        }, 500);
      } else if (attempts >= maxAttempts) {
        clearInterval(tryScroll);
      }
      attempts++;
    }, 100);

    return () => clearInterval(tryScroll);
  }, [pathname, searchParams]);

  // useEffect(() => {
  //   if (pathname !== "/") return;

  //   const params = new URLSearchParams(window.location.search);
  //   const scrollTarget = params.get("scrollTo");
  //   if (!scrollTarget) return;

  //   let attempts = 0;
  //   const maxAttempts = 20;

  //   const tryScroll = setInterval(() => {
  //     const element = document.getElementById(scrollTarget);
  //     if (element) {
  //       clearInterval(tryScroll);
  //       element.scrollIntoView({ behavior: "smooth" });
  //       setTimeout(() => {
  //         router.replace("/", { scroll: false });
  //       }, 500);
  //     } else if (attempts >= maxAttempts) {
  //       clearInterval(tryScroll);
  //     }
  //     attempts++;
  //   }, 100);

  //   return () => clearInterval(tryScroll);
  // }, [pathname]);
  const handleNavigation = (scrollTarget: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (pathname === "/") {
      const element = document.getElementById(scrollTarget);
      if (element) element.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push(`/?scrollTo=${scrollTarget}`);
    }
  };

  // ✅ Home click handler
  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 50) setVisible(true);
      else if (currentScrollY > lastScrollY.current + 10) setVisible(false);
      else if (currentScrollY < lastScrollY.current - 10) setVisible(true);
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const handleCategoryEnter = () => {
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
    setIsCategoryOpen(true);
  };

  const handleCategoryLeave = () => {
    if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
    leaveTimeoutRef.current = setTimeout(() => setIsCategoryOpen(false), 150);
  };

  useEffect(() => {
    return () => {
      if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
    };
  }, []);

  const handleCategoryClick = (item: (typeof categoryItems)[0]) => {
    if (item.id === "divider") return;
    if (item.gender && item.main && item.sub) {
      setIsCategoryOpen(false);
      setIsMobileMenuOpen(false);
      router.push(`/product-category/${item.gender}/${item.main}/${item.sub}`);
    }
  };

  const handleMobileNavClick = (scrollTarget: string) => {
    setIsMobileMenuOpen(false);
    if (pathname === "/") {
      setTimeout(() => {
        const element = document.getElementById(scrollTarget);
        if (element) element.scrollIntoView({ behavior: "smooth" });
      }, 300);
    } else {
      router.push(`/?scrollTo=${scrollTarget}`);
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <header
        className="fixed top-0 left-0 w-full z-50 bg-black/30 backdrop-blur-md text-white"
        style={{
          transform: visible ? "translateY(0)" : "translateY(-100%)",
          transition: "transform 0.4s ease",
        }}
      >
        {/* ── DESKTOP LAYOUT ── */}
        <div className="hidden sm:flex justify-between items-center px-16 py-3">
          {/* Left — Categories Dropdown */}
          {/* <div ref={categoryRef}>
            <div
              className="relative inline-block"
              onMouseEnter={handleCategoryEnter}
              onMouseLeave={handleCategoryLeave}
            >
              <button
                className="flex items-center gap-2 bg-[#ffffff]/40 text-[#f7efdf] font-medium text-sm md:text-base py-2 px-4 md:py-2.5 md:px-5 rounded-xl transition-all duration-200 ease-out shadow-md hover:shadow-lg hover:bg-[#ffffff]/50 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#275b4b] group"
                aria-label="Categories menu"
                aria-expanded={isCategoryOpen}
              >
                <span className="font-semibold bg-linear-to-r from-[#ffffff] to-[#f2fff2] bg-clip-text text-transparent">
                  Categories
                </span>
                <ChevronDown
                  size={14}
                  className={`transition-transform text-[#ffffff] duration-300 ease-out ${isCategoryOpen ? "rotate-180" : ""}`}
                />
              </button>

              <div
                className={`absolute top-full left-0 mt-2 min-w-50 md:min-w-55 z-50 transition-all duration-500 ease-out origin-top ${
                  isCategoryOpen
                    ? "opacity-100 visible translate-y-0 scale-100 pointer-events-auto"
                    : "opacity-0 invisible -translate-y-3 scale-95 pointer-events-none"
                }`}
              >
                <ul className="bg-[#121314]/70 backdrop-blur-md rounded-xl md:rounded-xl py-2 shadow-xl shadow-black/10 border border-[#ea4d75]/10 list-none m-0">
                  {categoryItems.map((item, idx) => {
                    if (item.id === "divider") {
                      return (
                        <li
                          key={`divider-${idx}`}
                          className="h-px bg-linear-to-r from-transparent via-[#ea4d75]/60 to-transparent my-1.5 mx-3"
                        />
                      );
                    }
                    return (
                      <li
                        key={item.id}
                        className="flex items-center gap-2.5 px-3 md:px-4 py-2 md:py-2.5 mx-1.5 rounded-xl text-[#eafff4] transition-all duration-200 ease-out cursor-pointer hover:bg-[#d2ffd0]/10 hover:text-[#ffffff] hover:translate-x-1 hover:pl-5 focus:outline-none focus:ring-2 focus:ring-[#f2fff2]"
                        onClick={() => handleCategoryClick(item)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleCategoryClick(item);
                          }
                        }}
                      >
                        <span className="font-medium text-xs md:text-sm">
                          {item.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div> */}
          <CategoryDropdown></CategoryDropdown>

          {/* Center — Logo + Nav */}
          <div className="flex justify-center items-center gap-2 md:gap-4">
            <div className="hidden sm:flex justify-center gap-3 md:gap-4 text-xs md:text-sm">
              {/* Home */}
              <Link
                href="/"
                onClick={handleHomeClick}
                className="hover:opacity-60 transition-opacity tracking-wide"
              >
                Home
              </Link>
              {/* Woman */}
              <Link
                href="/?scrollTo=trending-women"
                onClick={handleNavigation("trending-women")}
                className="hover:opacity-60 transition-opacity tracking-wide"
              >
                Woman
              </Link>
              {/* Man */}
              <Link
                href="/?scrollTo=trending-men"
                onClick={handleNavigation("trending-men")}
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

            <div className="hidden sm:flex justify-center gap-3 md:gap-4 text-xs md:text-sm">
              {/* Handicraft */}
              <Link
                href="/?scrollTo=Handi_craft"
                onClick={handleNavigation("Handi_craft")}
                className="hover:opacity-60 transition-opacity tracking-wide"
              >
                Handicraft
              </Link>
              {/* Home Decor */}
              <Link
                href="/?scrollTo=Home_decor"
                onClick={handleNavigation("Home_decor")}
                className="hover:opacity-60 transition-opacity tracking-wide"
              >
                Home decor
              </Link>
              {/* New Arrivals */}
              <Link
                href="/?scrollTo=New_arrivals"
                onClick={handleNavigation("New_arrivals")}
                className="hover:opacity-60 transition-opacity tracking-wide"
              >
                New Arrival's
              </Link>
            </div>
          </div>

          {/* Right — Icons */}
          <div className="flex justify-end items-center gap-4 md:gap-6">
            <Search
              size={18}
              className="cursor-pointer hover:opacity-60 transition-opacity md:w-5 md:h-5"
            />
            <Heart
              size={18}
              className="cursor-pointer hover:opacity-60 transition-opacity md:w-5 md:h-5"
            />
            <div className="relative">
              <ShoppingCart
                size={18}
                className="cursor-pointer hover:opacity-60 transition-opacity"
                onClick={() => setCartOpen(true)}
              />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-[17px] h-[17px] px-0.5 rounded-full bg-rose-500 text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </div>
            {mounted ? (
              user ? (
                user.image ? (
                  <Link
                    href={
                      user.role === "customer"
                        ? "/dashboard/account-info"
                        : "/dashboard"
                    }
                  >
                    <Image
                      src={user.image}
                      alt={user.name ?? "User avatar"}
                      width={28}
                      height={28}
                      loading="lazy"
                      className="rounded-full w-7 h-7 object-cover cursor-pointer hover:opacity-80 transition-opacity ring-1 ring-white/30"
                    />
                  </Link>
                ) : (
                  <Link
                    href={
                      user.role === "customer"
                        ? "/dashboard/account-info"
                        : "/dashboard"
                    }
                  >
                    <User
                      size={18}
                      className="cursor-pointer hover:opacity-60 transition-opacity"
                    />
                  </Link>
                )
              ) : (
                <Link href="/my-account">
                  <LogIn size={18} />
                </Link>
              )
            ) : (
              <div className="w-[18px] h-[18px]" />
            )}
          </div>
        </div>
      </header>

      {/* ── MOBILE HEADER ── */}
      <div className="flex md:hidden justify-between items-center px-4 py-3 bg-black/40 backdrop-blur-md fixed top-0 left-0 w-full z-50">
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
        <div className="flex items-center gap-3 text-white">
          <Search size={20} />
          <Heart size={20} />
          <div className="relative">
            <ShoppingCart
              size={20}
              className="cursor-pointer"
              onClick={() => setCartOpen(true)}
            />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 min-w-[17px] h-[17px] px-0.5 rounded-full bg-rose-500 text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </div>
          <User size={20} />
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {/* ── FULLSCREEN MOBILE MENU ── */}
      <div
        className={`fixed inset-0 z-50 h-screen px-3 bg-black transition-all duration-300
                    ${isMobileMenuOpen ? "opacity-100 visible pointer-events-auto" : "opacity-0 invisible pointer-events-none"}`}
      >
        <div className="flex justify-between items-center px-5 py-3 border-b border-white/10">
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
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center"
          >
            <X size={16} className="text-white" />
          </button>
        </div>

        <div className="overflow-y-auto h-full px-6 py-7">
          <nav className="flex flex-col gap-1">
            {/* Home - mobile */}
            <Link
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                if (pathname === "/") {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } else {
                  router.push("/");
                }
              }}
              className="flex items-center justify-between px-4 py-3.5 rounded-xl text-[15px] font-medium transition-all bg-white/10 text-white border border-white/20"
            >
              Home
              <ChevronDown size={14} className="-rotate-90 text-white/40" />
            </Link>

            {/* Woman - mobile */}
            <Link
              href="/?scrollTo=trending-women"
              onClick={(e) => {
                e.preventDefault();
                handleMobileNavClick("trending-women");
              }}
              className="flex items-center justify-between px-4 py-3.5 rounded-xl text-[15px] font-medium transition-all text-white/70 hover:text-white hover:bg-white/10 border border-transparent"
            >
              Woman
              <ChevronDown size={14} className="-rotate-90 text-white/40" />
            </Link>

            {/* Man - mobile */}
            <Link
              href="/?scrollTo=trending-men"
              onClick={(e) => {
                e.preventDefault();
                handleMobileNavClick("trending-men");
              }}
              className="flex items-center justify-between px-4 py-3.5 rounded-xl text-[15px] font-medium transition-all text-white/70 hover:text-white hover:bg-white/10 border border-transparent"
            >
              Man
              <ChevronDown size={14} className="-rotate-90 text-white/40" />
            </Link>

            {/* Handicraft - mobile */}
            <Link
              href="/?scrollTo=Handi_craft"
              onClick={(e) => {
                e.preventDefault();
                handleMobileNavClick("Handi_craft");
              }}
              className="flex items-center justify-between px-4 py-3.5 rounded-xl text-[15px] font-medium transition-all text-white/70 hover:text-white hover:bg-white/10 border border-transparent"
            >
              Handicraft
              <ChevronDown size={14} className="-rotate-90 text-white/40" />
            </Link>

            {/* Home Decor - mobile */}
            <Link
              href="/?scrollTo=Home_decor"
              onClick={(e) => {
                e.preventDefault();
                handleMobileNavClick("Home_decor");
              }}
              className="flex items-center justify-between px-4 py-3.5 rounded-xl text-[15px] font-medium transition-all text-white/70 hover:text-white hover:bg-white/10 border border-transparent"
            >
              Home Decor
              <ChevronDown size={14} className="-rotate-90 text-white/40" />
            </Link>

            {/* New Arrivals - mobile */}
            <Link
              href="/?scrollTo=New_arrivals"
              onClick={(e) => {
                e.preventDefault();
                handleMobileNavClick("New_arrivals");
              }}
              className="flex items-center justify-between px-4 py-3.5 rounded-xl text-[15px] font-medium transition-all text-white/70 hover:text-white hover:bg-white/10 border border-transparent"
            >
              New Arrival's
              <ChevronDown size={14} className="-rotate-90 text-white/40" />
            </Link>
          </nav>

          <div className="border-t border-white/10 mb-6" />

          <p className="text-[11px] tracking-[0.12em] text-white/40 uppercase mb-3">
            Categories
          </p>
          <div className="grid grid-cols-2 gap-2 mb-8">
            {categoryItems
              .filter((item) => item.id !== "divider")
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleCategoryClick(item)}
                  className="px-4 py-3.5 rounded-xl bg-white/5 border border-white/20 text-white/85 text-[13px] text-left font-medium hover:bg-white/10 hover:text-white transition-all"
                >
                  {item.label}
                </button>
              ))}
          </div>

          <div className="border-t border-white/10 pt-6 pb-8 flex justify-center gap-8">
            {[
              { icon: <Search size={20} />, label: "Search" },
              { icon: <User size={20} />, label: "Account" },
              { icon: <Heart size={20} />, label: "Wishlist" },
              {
                icon: (
                  <div className="relative">
                    <ShoppingCart size={20} />
                    {cartCount > 0 && (
                      <span className="absolute -top-2 -right-2 min-w-[15px] h-[15px] px-0.5 rounded-full bg-rose-500 text-white text-[9px] font-semibold flex items-center justify-center leading-none">
                        {cartCount > 99 ? "99+" : cartCount}
                      </span>
                    )}
                  </div>
                ),
                label: "Cart",
                onClick: () => {
                  setIsMobileMenuOpen(false);
                  setCartOpen(true);
                },
              },
            ].map(({ icon, label, onClick }) => (
              <button
                key={label}
                onClick={onClick}
                className="flex flex-col items-center gap-2 text-white/60 hover:text-white transition-colors"
              >
                {icon}
                <span className="text-[11px] font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <CartModal
        isOpen={cartOpen}
        onClose={() => {
          setCartOpen(false);
          setCartCount(getCart().reduce((sum, i) => sum + i.quantity, 0));
        }}
      />
    </>
  );
}
