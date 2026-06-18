"use client";
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import Image from "next/image";
import {
  FiHeart,
  FiBarChart2,
  FiMail,
  FiTruck,
  FiShoppingBag,
  FiX,
  FiSearch,
} from "react-icons/fi";
import {
  FaFacebookF,
  FaTwitter,
  FaPinterestP,
  FaLinkedinIn,
  FaWhatsapp,
} from "react-icons/fa";
import { addToCart } from "@/lib/healper/cartItem";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  getPublicProductById,
  selectSelectedProduct,
  selectProductLoading,
} from "@/lib/redux/slices/productsSlice";
import { IProduct, IVariant } from "@/lib/redux/types/product.type";
import { useRouter } from "next/navigation";
import ProductPageSkeleton from "@/app/components/ProductPageSkeleton";

// ─── Types ────────────────────────────────────────────────────────────────────
// Your API returns { product, variants } inside payload.data — same shape your
// working code casts to via "as ProductData".
interface ProductData {
  product: IProduct;
  variants: IVariant[];
}

// ─── Helpers (stable references — defined outside component) ─────────────────
function formatPrice(price: number): string {
  return new Intl.NumberFormat("bn-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

const SOCIAL_LINKS = [
  {
    Icon: FaFacebookF,
    label: "Share on Facebook",
    href: (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  },
  {
    Icon: FaTwitter,
    label: "Share on Twitter",
    href: (url: string) => `https://twitter.com/intent/tweet?url=${url}`,
  },
  {
    Icon: FaPinterestP,
    label: "Share on Pinterest",
    href: (url: string) => `https://pinterest.com/pin/create/button/?url=${url}`,
  },
  {
    Icon: FaLinkedinIn,
    label: "Share on LinkedIn",
    href: (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
  },
  {
    Icon: FaWhatsapp,
    label: "Share on WhatsApp",
    href: (url: string) => `https://wa.me/?text=${url}`,
  },
] as const;

// ─── Component ────────────────────────────────────────────────────────────────
export default function ProductPageClient({ id }: { id: string }) {
  const dispatch = useAppDispatch();
  const router = useRouter();

  // Read from Redux exactly like your working code — cast to ProductData
  const selectedProductData = useAppSelector(selectSelectedProduct) as ProductData | null;
  const loading = useAppSelector(selectProductLoading);

  const product = selectedProductData?.product ?? null;
  const variants = useMemo(
    () => selectedProductData?.variants ?? [],
    [selectedProductData?.variants],
  );

  // ── UI state ──────────────────────────────────────────────────────────────
  const [mainImage, setMainImage] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedVariant, setSelectedVariant] = useState<IVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"description" | "additional">("description");
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);
  const [pageUrl, setPageUrl] = useState("");

  const imageContainerRef = useRef<HTMLDivElement>(null);

  // ── Fetch product on mount / id change ───────────────────────────────────
  useEffect(() => {
    if (!id) return;
    dispatch(getPublicProductById(id));
  }, [dispatch, id]);

  // ── Page URL for social sharing (client-only) ─────────────────────────────
  useEffect(() => {
    setPageUrl(encodeURIComponent(window.location.href));
  }, []);

  // ── Derived / memoised data ───────────────────────────────────────────────
  const availableColors = useMemo(
    () =>
      variants
        .map((v) => v.attributes?.find((a) => a.key === "color")?.value)
        .filter((val, idx, arr): val is string => !!val && arr.indexOf(val) === idx),
    [variants],
  );

  const availableSizes = useMemo(
    () =>
      variants
        .filter(
          (v) => v.attributes?.find((a) => a.key === "color")?.value === selectedColor,
        )
        .map((v) => v.attributes?.find((a) => a.key === "size")?.value)
        .filter((val, idx, arr): val is string => !!val && arr.indexOf(val) === idx),
    [variants, selectedColor],
  );

  const allThumbnails = useMemo(() => {
    const imgs = [
      ...(product?.images ?? []),
      ...(variants.map((v) => v.image).filter(Boolean) as string[]),
    ];
    return [...new Set(imgs)];
  }, [product?.images, variants]);

  const displayPrice = selectedVariant?.selling_price ?? product?.selling_price ?? 0;
  const maxStock = selectedVariant?.stock ?? product?.stock ?? 0;
  const inStock = maxStock > 0;

  // ── Set default colour + size once variants load ──────────────────────────
  useEffect(() => {
    if (variants.length === 0 || selectedColor) return;
    const firstColor = availableColors[0];
    if (!firstColor) return;
    setSelectedColor(firstColor);
    const firstSize = variants
      .filter((v) => v.attributes?.find((a) => a.key === "color")?.value === firstColor)
      .map((v) => v.attributes?.find((a) => a.key === "size")?.value)
      .find(Boolean);
    if (firstSize) setSelectedSize(firstSize);
  }, [variants, availableColors]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Resolve selected variant when colour / size changes ───────────────────
  useEffect(() => {
    if (!selectedColor || variants.length === 0) return;
    const variant = variants.find((v) => {
      const color = v.attributes?.find((a) => a.key === "color")?.value;
      const size = v.attributes?.find((a) => a.key === "size")?.value;
      return selectedSize
        ? color === selectedColor && size === selectedSize
        : color === selectedColor;
    });
    setSelectedVariant(variant ?? null);
  }, [selectedColor, selectedSize, variants]);

  // ── Sync main image when variant changes ─────────────────────────────────
  useEffect(() => {
    if (selectedVariant?.image) setMainImage(selectedVariant.image);
  }, [selectedVariant]);

  // ── Set main image when product first loads (only if not already set) ─────
  useEffect(() => {
    if (product?.images && product.images.length > 0 && !mainImage) {
      setMainImage(product.images[0]);
    }
  }, [product]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Reset quantity on variant change ─────────────────────────────────────
  useEffect(() => {
    setQuantity(1);
  }, [selectedColor, selectedSize]);

  // ── Keyboard / scroll-lock for zoom modal ────────────────────────────────
  useEffect(() => {
    if (!isZoomed) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setIsZoomed(false); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isZoomed]);

  // ── Event handlers ────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = imageContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setZoomPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }, []);

  const handleColorSelect = useCallback(
    (color: string) => {
      setSelectedColor(color);
      const firstSize = variants
        .filter((v) => v.attributes?.find((a) => a.key === "color")?.value === color)
        .map((v) => v.attributes?.find((a) => a.key === "size")?.value)
        .find(Boolean);
      setSelectedSize(firstSize ?? "");
    },
    [variants],
  );

  const handleAddToCart = useCallback(() => {
    if (!product) return;
    addToCart({
      _id: product._id,
      name: product.name,
      variantId: selectedVariant?._id ?? product._id,
      price: displayPrice,
      quantity,
      image: mainImage,
      attributes: { size: selectedSize, color: selectedColor },
    });
  }, [product, selectedVariant, displayPrice, quantity, mainImage, selectedSize, selectedColor]);

  const handleBuyNow = useCallback(() => {
    if (!product) return;
    localStorage.setItem(
      "buyNow",
      JSON.stringify({
        _id: product._id,
        name: product.name,
        variantId: selectedVariant?._id ?? product._id,
        price: displayPrice,
        quantity,
        image: mainImage,
        attributes: { size: selectedSize, color: selectedColor },
      }),
    );
    router.push("/checkout?mode=buyNow");
  }, [product, selectedVariant, displayPrice, quantity, mainImage, selectedSize, selectedColor, router]);

  // ── Guards ────────────────────────────────────────────────────────────────
  if (loading && !product) {
    return <ProductPageSkeleton />;
  }

  if (!product && !loading) {
    return (
      <div className="min-h-screen bg-white pt-[90px] flex flex-col items-center justify-center gap-4">
        <p className="text-[#444] text-lg">Product not found.</p>
        <button
          type="button"
          onClick={() => router.back()}
          className="text-sm text-[#888] underline hover:text-[#333] transition-colors"
        >
          ← Go back
        </button>
      </div>
    );
  }

  const productCode = product?.sku ?? "N/A";
  const categoryName =
    product?.category_id && typeof product.category_id === "object"
      ? product.category_id.name
      : "";

  return (
    <div className="min-h-screen bg-white pt-[90px]">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 py-8 sm:py-10">

        {/* ── TOP SECTION ─────────────────────────────────────────────────── */}
        <div className="flex gap-8 lg:gap-12 flex-col md:flex-row">

          {/* LEFT: Image gallery
               Mobile  → main image full-width, thumbnail strip below
               Desktop → vertical thumbnail column on the left, main image fills rest
          */}
          <div className="flex-1 min-w-0 flex flex-col sm:flex-row gap-3">

            {/* ── Desktop: vertical thumbnail column (left) ── */}
            {allThumbnails.length > 1 && (
              <div className="hidden sm:flex flex-col gap-2 flex-shrink-0 w-[85px]">
                {allThumbnails.map((src, i) => (
                  <button
                    key={`thumb-${i}`}
                    type="button"
                    aria-label={`View image ${i + 1}`}
                    onClick={() => setMainImage(src)}
                    className={`w-[85px] h-[105px] border-2 overflow-hidden transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c2b28] ${
                      mainImage === src
                        ? "border-[#2c2b28]"
                        : "border-[#e5e0d8] hover:border-[#aaa]"
                    }`}
                  >
                    <div className="relative w-full h-full">
                      <Image
                        src={src}
                        alt={`${product?.name ?? "Product"} – view ${i + 1}`}
                        fill
                        sizes="85px"
                        loading="lazy"
                        className="object-cover"
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* ── Main image + mobile strip wrapper ── */}
            <div className="flex flex-col gap-3 flex-1 min-w-0">

              {/* Main image */}
              <div
                ref={imageContainerRef}
                role="img"
                aria-label={`${product?.name ?? "Product"} – main product image`}
                className="relative w-full bg-[#f5f3ef] overflow-hidden cursor-zoom-in"
                style={{
                  aspectRatio: "3 / 4",
                  maxHeight: "clamp(500px, 72vh, 680px)",
                }}
                onMouseMove={handleMouseMove}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                onClick={() => setIsZoomed(true)}
              >
                {mainImage && (
                  <>
                    {/* Base image — priority = LCP element */}
                    <Image
                      src={mainImage}
                      alt={product?.name ?? "Product"}
                      fill
                      priority
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
                      className="object-cover transition-opacity duration-200"
                      style={{ opacity: isHovering ? 0 : 1 }}
                    />

                    {/* Hover zoom overlay */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 transition-opacity duration-200 pointer-events-none"
                      style={{
                        backgroundImage: `url(${mainImage})`,
                        backgroundSize: "250%",
                        backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                        backgroundRepeat: "no-repeat",
                        opacity: isHovering ? 1 : 0,
                      }}
                    />
                  </>
                )}

                {/* Zoom button */}
                <button
                  type="button"
                  aria-label="Open full-screen image"
                  className="absolute top-3 right-3 w-9 h-9 bg-white/90 flex items-center justify-center shadow hover:bg-white transition z-10 focus-visible:outline-2 focus-visible:outline-[#2c2b28]"
                  onClick={(e) => { e.stopPropagation(); setIsZoomed(true); }}
                >
                  <FiSearch size={16} className="text-[#555]" />
                </button>
              </div>

              {/* ── Mobile: real thumbnail strip below main image ── */}
              {allThumbnails.length > 1 && (
                <div className="flex sm:hidden gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {allThumbnails.map((src, i) => (
                    <button
                      key={`mob-thumb-${i}`}
                      type="button"
                      aria-label={`View image ${i + 1}`}
                      onClick={() => setMainImage(src)}
                      className={`flex-shrink-0 w-[72px] h-[90px] border-2 overflow-hidden transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c2b28] ${
                        mainImage === src ? "border-[#2c2b28]" : "border-[#e5e0d8]"
                      }`}
                    >
                      <div className="relative w-full h-full">
                        <Image
                          src={src}
                          alt={`${product?.name ?? "Product"} – view ${i + 1}`}
                          fill
                          sizes="72px"
                          loading="eager"
                          className="object-cover"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}

            </div>
          </div>

          {/* RIGHT: Product Info */}
          <div className="flex-1 md:max-w-[460px] lg:max-w-[500px]">

            {/* Title */}
            <h1 className="text-[1.6rem] sm:text-[2rem] font-light text-[#1a1a1a] leading-tight mb-1">
              {product?.name}
            </h1>
            {categoryName && (
              <p className="text-[1rem] sm:text-[1.1rem] font-light text-[#888] mb-3">
                {categoryName}
              </p>
            )}

            {/* Meta */}
            <div className="flex flex-col gap-1 mb-4 text-[0.875rem]">
              <div className="flex gap-3">
                <span className="text-[#999] w-[110px] flex-shrink-0">Product code</span>
                <span className="text-[#333]">{productCode}</span>
              </div>
              <div className="flex gap-3">
                <span className="text-[#999] w-[110px] flex-shrink-0">Availability</span>
                <span className={inStock ? "text-emerald-600 font-medium" : "text-rose-600 font-medium"}>
                  {inStock ? `In stock (${maxStock} left)` : "Out of stock"}
                </span>
              </div>
            </div>

            <hr className="border-[#e5e0d8] mb-5" />

            {/* Price */}
            <div className="text-[1.8rem] sm:text-[2rem] font-light text-[#1a1a1a] mb-5 tracking-tight">
              {formatPrice(displayPrice)}
              <span className="text-[1.4rem] sm:text-[1.6rem] ml-1 font-light">৳</span>
            </div>

            <hr className="border-[#e5e0d8] mb-5" />

            {/* Color selector */}
            {availableColors.length > 0 && (
              <div className="mb-5">
                <p className="text-[0.875rem] text-[#666] mb-2">
                  Colour{" "}
                  <span className="text-[#1a1a1a] font-medium">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Select colour ${color}`}
                      aria-pressed={selectedColor === color}
                      onClick={() => handleColorSelect(color)}
                      className={`w-8 h-8 rounded-full border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c2b28] ${
                        selectedColor === color
                          ? "border-[#2c2b28] ring-2 ring-offset-1 ring-[#2c2b28]"
                          : "border-[#ccc] hover:border-[#666]"
                      }`}
                      style={{ backgroundColor: color.toLowerCase() }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size selector */}
            {availableSizes.length > 0 && (
              <div className="mb-5">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[0.875rem] text-[#666]">
                    Size{" "}
                    <span className="text-[#1a1a1a] font-medium">{selectedSize}</span>
                  </p>
                  <button
                    type="button"
                    className="text-[0.78rem] text-[#999] underline hover:text-[#555] transition-colors"
                  >
                    Size guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      aria-label={`Select size ${size}`}
                      aria-pressed={selectedSize === size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border text-[0.82rem] font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#2c2b28] ${
                        selectedSize === size
                          ? "border-[#2c2b28] bg-[#2c2b28] text-white"
                          : "border-[#ddd] text-[#444] hover:border-[#888]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {selectedSize && (
                  <button
                    type="button"
                    onClick={() => setSelectedSize("")}
                    className="mt-2 text-[0.8rem] text-rose-500 hover:underline flex items-center gap-1 transition-colors"
                  >
                    <FiX size={12} />
                    <span>Clear size</span>
                  </button>
                )}
              </div>
            )}

            {/* Quantity + Add to Cart */}
            <div className="flex gap-3 mb-3">
              <div
                className="flex border border-[#ddd] items-center flex-shrink-0"
                role="group"
                aria-label="Quantity"
              >
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="w-10 h-[52px] text-[1.2rem] text-[#555] hover:bg-[#f5f3ef] transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  −
                </button>
                <span
                  aria-live="polite"
                  className="w-12 text-center text-black text-[1rem] select-none"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => (q < maxStock ? q + 1 : q))}
                  disabled={quantity >= maxStock}
                  className="w-10 h-[52px] text-[1.2rem] text-[#555] hover:bg-[#f5f3ef] transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-1 bg-[#1a1a1a] text-white text-[0.875rem] font-medium tracking-wide py-3 flex items-center justify-center gap-2 hover:bg-[#2c2b28] active:scale-[0.99] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#2c2b28]"
              >
                <span aria-hidden="true" className="text-lg leading-none">+</span>
                {inStock ? "Add to cart" : "Out of stock"}
              </button>
            </div>

            {/* Buy Now */}
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!inStock}
              className="w-full border border-[#1a1a1a] text-[#1a1a1a] text-[0.875rem] font-medium py-3 hover:bg-[#f5f3ef] active:scale-[0.99] transition-all duration-200 mb-5 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#2c2b28]"
            >
              Buy Now
            </button>

            {/* Wishlist / Compare / Ask */}
            <div className="flex gap-5 mb-5 text-[0.85rem] text-[#666] flex-wrap">
              <button
                type="button"
                className="flex items-center gap-1.5 hover:text-rose-500 transition-colors group"
              >
                <FiHeart size={15} className="text-rose-400 group-hover:scale-110 transition-transform" />
                <span className="text-rose-400 underline underline-offset-2">Add to wishlist</span>
              </button>
              <button
                type="button"
                className="flex items-center gap-1.5 hover:text-[#333] transition-colors"
              >
                <FiBarChart2 size={15} />
                <span>Compare</span>
              </button>
              <button
                type="button"
                className="flex items-center gap-1.5 hover:text-[#333] transition-colors"
              >
                <FiMail size={15} />
                <span>Ask about product</span>
              </button>
            </div>

          </div>
        </div>

        {/* ── SECOND SECTION: social + shipping ───────────────────────────── */}
        <div className="flex gap-8 lg:gap-12 flex-col md:flex-row mt-2">
          <div className="hidden md:flex flex-1" />
          <div className="flex-1 md:max-w-[460px] lg:max-w-[500px]">

            {/* Social share */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {SOCIAL_LINKS.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={pageUrl ? href(pageUrl) : "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 border border-[#ddd] flex items-center justify-center text-[#777] hover:border-[#555] hover:text-[#333] transition-all focus-visible:outline-2 focus-visible:outline-[#2c2b28]"
                >
                  <Icon size={13} />
                </a>
              ))}
            </div>

            {/* Shipping info */}
            <div className="border border-[#e5e0d8] flex flex-col sm:flex-row">
              <div className="flex-1 flex items-center gap-3 p-3 sm:border-r border-b sm:border-b-0 border-[#e5e0d8]">
                <FiTruck size={22} className="text-[#555] flex-shrink-0" />
                <div>
                  <p className="text-[0.85rem] font-medium text-[#333]">Free shipping</p>
                  <p className="text-[0.78rem] text-[#999]">On orders over ৳1,499</p>
                </div>
              </div>
              <div className="flex-1 flex items-center gap-3 p-3">
                <FiShoppingBag size={22} className="text-[#555] flex-shrink-0" />
                <p className="text-[0.85rem] font-medium text-[#333]">
                  Home delivery or store pickup
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── TABS ─────────────────────────────────────────────────────────── */}
        <div
          role="tablist"
          aria-label="Product information"
          className="border-b border-[#e5e0d8] mt-10"
        >
          <div className="flex gap-6 sm:gap-8">
            {(["description", "additional"] as const).map((tab) => (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={activeTab === tab}
                aria-controls={`tabpanel-${tab}`}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-[0.9rem] sm:text-[0.95rem] font-light capitalize transition-all border-b-2 -mb-[2px] focus-visible:outline-none focus-visible:text-[#1a1a1a] ${
                  activeTab === tab
                    ? "border-[#1a1a1a] text-[#1a1a1a]"
                    : "border-transparent text-[#999] hover:text-[#555]"
                }`}
              >
                {tab === "description" ? "Description" : "Additional information"}
              </button>
            ))}
          </div>
        </div>

        <div
          id="tabpanel-description"
          role="tabpanel"
          hidden={activeTab !== "description"}
          className="mt-6 sm:mt-8 max-w-[700px] text-[0.9rem] text-[#444] leading-7"
        >
          <p>{product?.description || "No description available."}</p>
        </div>

        <div
          id="tabpanel-additional"
          role="tabpanel"
          hidden={activeTab !== "additional"}
          className="mt-6 sm:mt-8 max-w-[700px] text-[0.9rem] text-[#444]"
        >
          <dl className="flex flex-col gap-2">
            {([
              ["SKU", product?.sku],
              [
                "Category",
                typeof product?.category_id === "object"
                  ? product.category_id.name
                  : product?.category_id,
              ],
              ["Stock", `${selectedVariant?.stock ?? product?.stock ?? 0} units`],
              ...(selectedVariant ? [["Variant SKU", selectedVariant.sku]] : []),
            ] as [string, string | undefined][]).map(([label, value]) => (
              <div key={label} className="flex gap-3">
                <dt className="text-[#999] w-[120px] flex-shrink-0 leading-7">{label}</dt>
                <dd className="text-[#333] leading-7">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

      </div>

      {/* ── ZOOM MODAL ────────────────────────────────────────────────────── */}
      {isZoomed && mainImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Product image zoom"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 cursor-zoom-out"
          onClick={() => setIsZoomed(false)}
        >
          <button
            type="button"
            aria-label="Close zoom"
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/25 text-white flex items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-white"
            onClick={() => setIsZoomed(false)}
          >
            <FiX size={20} />
          </button>

          <div
            className="relative w-[92vw] h-[88vh] max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={mainImage}
              alt={product?.name ?? "Product"}
              fill
              priority
              sizes="92vw"
              className="object-contain"
            />
          </div>

          {/* Thumbnail strip inside modal */}
          {allThumbnails.length > 1 && (
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
              {allThumbnails.map((src, i) => (
                <button
                  key={`zoom-thumb-${i}`}
                  type="button"
                  aria-label={`View image ${i + 1}`}
                  onClick={(e) => { e.stopPropagation(); setMainImage(src); }}
                  className={`w-12 h-14 border-2 overflow-hidden transition-all ${
                    mainImage === src ? "border-white" : "border-white/30 hover:border-white/70"
                  }`}
                >
                  <div className="relative w-full h-full">
                    <Image src={src} alt={`Thumbnail ${i + 1}`} fill sizes="48px" loading="eager" className="object-cover" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}