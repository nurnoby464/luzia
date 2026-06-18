// app/craft/[id]/page.tsx
"use client";

import { crafts } from "@/lib/products";
import { notFound } from "next/navigation";
import Image from "next/image";
import { useState, use } from "react";
import {
  FiHeart,
  FiBarChart2,
  FiMail,
  FiTruck,
  FiShoppingBag,
} from "react-icons/fi";
import {
  FaFacebookF,
  FaTwitter,
  FaPinterestP,
  FaLinkedinIn,
} from "react-icons/fa";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];

interface Props {
  params: Promise<{ id: string }>;
}

export default function CraftDetails({ params }: Props) {
  const { id } = use(params);
  const craft = crafts.find((c) => String(c.id) === id);

  if (!craft) return notFound();

  return <CraftDetailsClient craft={craft} />;
}

function CraftDetailsClient({ craft }: { craft: (typeof crafts)[number] }) {
  // Generate additional thumbnails based on craft category
  const getThumbnails = () => {
    const thumbnails = [craft.image];
    // Add hover image if available, otherwise use same image
    if (craft.hoverImage) {
      thumbnails.push(craft.hoverImage);
    } else {
      // Generate variant images based on category
      const variantSuffixes = ["-detail1", "-detail2"];
      variantSuffixes.forEach((suffix) => {
        const variantImage = craft.image.replace(
          /\.(jpg|webp|png)$/,
          `${suffix}.$1`,
        );
        thumbnails.push(variantImage);
      });
    }
    return thumbnails;
  };

  const thumbnails = getThumbnails();
  const [mainImage, setMainImage] = useState(craft.image);
  const [selectedSize, setSelectedSize] = useState("XS");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"description" | "additional">(
    "description",
  );

  // Generate product code based on craft id and category
  const productCode = `${craft.category?.substring(0, 3).toUpperCase() || "CRF"}${String(craft.id).padStart(4, "0")}${new Date().getFullYear()}`;

  // Generate dynamic price based on craft type
  const getPrice = () => {
    const basePrices = {
      Weaving: 45.99,
      Pottery: 38.5,
      Woodwork: 65.0,
      Textile: 52.75,
      Glasswork: 78.99,
      "Fiber Art": 42.3,
      Metalwork: 89.5,
      Printing: 35.25,
      Furniture: 125.0,
      Earthenware: 28.99,
      Dyeing: 48.0,
      Leatherwork: 55.5,
      "Nature Craft": 32.75,
    };
    return basePrices[craft.category as keyof typeof basePrices] || 49.99;
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);

  const price = getPrice();
  const isInStock = craft.id !== 2 && craft.id !== 7; // Example: some items out of stock

  return (
    <div className="min-h-screen bg-white pt-[90px]">
      <div className="max-w-[1300px] mx-auto px-6 py-10">
        {/* TOP SECTION */}
        <div className="flex gap-10 flex-col md:flex-row">
          {/* LEFT: Thumbnails + Main Image */}
          <div className="flex gap-3 flex-1">
            {/* Thumbnails */}
            <div className="flex flex-col gap-2 w-[90px]">
              {thumbnails.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setMainImage(src)}
                  className={`w-[85px] h-[105px] border-2 overflow-hidden transition-all duration-200 ${mainImage === src ? "border-[#2c2b28]" : "border-[#e5e0d8] hover:border-[#aaa]"}`}
                >
                  <div className="relative w-full h-full">
                    <Image
                      src={src}
                      alt={`${craft.title} view ${i + 1}`}
                      fill
                       sizes="(max-width: 768px) 100vw, 50vw" 
                      className="object-cover"
                      loading="eager"
                    />
                  </div>
                </button>
              ))}
            </div>

            {/* Main Image */}
            <div
              className="relative flex-1 bg-[#f5f3ef]"
              style={{ minHeight: "560px" }}
            >
              <Image
                src={mainImage}
                alt={craft.title}
                fill
                 sizes="(max-width: 768px) 100vw, 50vw" 
                className="object-cover"
                loading="lazy"
              />
              {/* Search icon */}
              <button className="absolute top-3 right-3 w-9 h-9 bg-white flex items-center justify-center shadow hover:bg-gray-50 transition">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#555"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            </div>
          </div>

          {/* RIGHT: Product Info */}
          <div className="flex-1 max-w-[500px]">
            {/* Name */}
            <h1 className="text-[2rem] font-light text-[#1a1a1a] mb-3">
              {craft.title}{" "}
              {craft.category && (
                <span className="text-[1.4rem] font-light text-[#666]">
                  ({craft.category})
                </span>
              )}
            </h1>

            {/* Meta */}
            <div className="flex flex-col gap-1 mb-4 text-[0.9rem]">
              <div className="flex gap-3">
                <span className="text-[#888] w-[110px]">Product Code</span>
                <span className="text-[#333]">{productCode}</span>
              </div>
              <div className="flex gap-3">
                <span className="text-[#888] w-[110px]">Origin</span>
                <span className="text-[#333]">{craft.origin}</span>
              </div>
              <div className="flex gap-3">
                <span className="text-[#888] w-[110px]">Category</span>
                <span className="text-[#333]">{craft.category}</span>
              </div>
              <div className="flex gap-3">
                <span className="text-[#888] w-[110px]">Availability</span>
                <span
                  className={`font-medium ${isInStock ? "text-green-600" : "text-[#e53935]"}`}
                >
                  {isInStock ? "In stock" : "Out of stock"}
                </span>
              </div>
            </div>

            <hr className="border-[#e5e0d8] mb-5" />

            {/* Price */}
            <div className="text-[2rem] font-light text-[#1a1a1a] mb-5 tracking-tight">
              ${formatPrice(price)}
            </div>

            <hr className="border-[#e5e0d8] mb-5" />

            {/* Color - dynamic based on craft */}
            <div className="mb-5">
              <div className="text-[0.9rem] text-[#555] mb-2">
                Color &nbsp;{" "}
                <span className="text-[#1a1a1a] font-medium">
                  {craft.category === "Pottery"
                    ? "Terracotta"
                    : craft.category === "Textile"
                      ? "Multicolor"
                      : craft.category === "Woodwork"
                        ? "Natural Wood"
                        : craft.category === "Glasswork"
                          ? "Clear"
                          : "Assorted"}
                </span>
              </div>
              <div className="flex gap-2">
                <button className="w-8 h-8 rounded-full border-2 border-[#aaa] bg-amber-700 hover:border-[#555] transition-all" />
                <button className="w-8 h-8 rounded-full border-2 border-[#aaa] bg-stone-600 hover:border-[#555] transition-all" />
                {craft.category === "Textile" && (
                  <button className="w-8 h-8 rounded-full border-2 border-[#aaa] bg-red-600 hover:border-[#555] transition-all" />
                )}
              </div>
            </div>

            {/* Size - only show for certain crafts */}
            {(craft.category === "Textile" ||
              craft.category === "Furniture" ||
              craft.category === "Leatherwork") && (
              <div className="mb-5">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[0.9rem] text-[#555]">
                    Size &nbsp;{" "}
                    <span className="text-[#1a1a1a] font-medium">
                      {selectedSize}
                    </span>
                  </span>
                  <button className="text-[0.8rem] text-[#888] underline hover:text-[#555]">
                    Size guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border text-[0.82rem] font-medium transition-all duration-150 ${
                        selectedSize === size
                          ? "border-[#2c2b28] bg-[#2c2b28] text-white"
                          : "border-[#ddd] text-[#444] hover:border-[#888]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setSelectedSize("XS")}
                  className="mt-2 text-[0.82rem] text-[#e53935] hover:underline flex items-center gap-1"
                >
                  <span>✕</span> <span>Clear</span>
                </button>
              </div>
            )}

            {/* Dimensions for furniture/ceramics */}
            {(craft.category === "Furniture" ||
              craft.category === "Pottery" ||
              craft.category === "Earthenware") && (
              <div className="mb-5">
                <div className="text-[0.9rem] text-[#555] mb-2">Dimensions</div>
                <div className="text-[0.9rem] text-[#333]">
                  {craft.category === "Furniture"
                    ? "75 x 65 x 80 cm"
                    : craft.category === "Pottery"
                      ? "25 x 25 x 30 cm"
                      : "20 x 20 x 15 cm"}
                </div>
              </div>
            )}

            {/* Quantity + Add to Cart */}
            <div className="flex gap-3 mb-3">
              <div className="flex border border-[#ddd] items-center">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-[52px] text-[1.2rem] text-[#555] hover:bg-[#f5f3ef] transition"
                  disabled={!isInStock}
                >
                  −
                </button>
                <span className="w-12 text-center text-[1rem]">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-10 h-[52px] text-[1.2rem] text-[#555] hover:bg-[#f5f3ef] transition"
                  disabled={!isInStock}
                >
                  +
                </button>
              </div>
              <button
                className={`flex-1 text-white text-[0.9rem] font-medium tracking-wide py-3 flex items-center justify-center gap-2 transition-colors duration-200 ${isInStock ? "bg-[#1a1a1a] hover:bg-[#333]" : "bg-gray-400 cursor-not-allowed"}`}
                disabled={!isInStock}
              >
                <span className="text-lg">+</span> Add to Collection
              </button>
            </div>

            {/* Buy Now */}
            <button
              className={`w-full border border-[#1a1a1a] text-[#1a1a1a] text-[0.9rem] font-medium py-3 mb-5 transition-colors duration-200 ${isInStock ? "hover:bg-[#f5f3ef]" : "opacity-50 cursor-not-allowed"}`}
              disabled={!isInStock}
            >
              Buy Now
            </button>

            {/* Wishlist / Compare */}
            <div className="flex gap-5 mb-5 text-[0.85rem] text-[#555]">
              <button className="flex items-center gap-1.5 hover:text-[#f25274] transition-colors">
                <FiHeart size={15} className="text-[#f25274]" />
                <span className="text-[#f25274] underline">
                  Add to wishlist
                </span>
              </button>
              <button className="flex items-center gap-1.5 hover:text-[#555] transition-colors">
                <FiBarChart2 size={15} />
                <span>Add to compare</span>
              </button>
            </div>

            <button className="flex items-center gap-1.5 text-[0.85rem] text-[#555] hover:text-[#333] transition-colors mb-5">
              <FiMail size={15} />
              <span>Ask about product</span>
            </button>
          </div>
        </div>

        {/* SECOND SECTION: social + shipping */}
        <div className="flex gap-10 flex-col md:flex-row mt-1">
          {/* Left spacer */}
          <div className="flex-1" />

          {/* Right: social + shipping */}
          <div className="flex-1 max-w-[500px]">
            {/* Social Icons */}
            <div className="flex gap-4 mb-2 mt-2">
              {[FaLinkedinIn, FaFacebookF, FaTwitter, FaPinterestP].map(
                (Icon, i) => (
                  <button
                    key={i}
                    className="w-8 h-8 border border-[#ddd] flex items-center justify-center text-[#777] hover:border-[#555] hover:text-[#333] transition-all"
                  >
                    <Icon size={13} />
                  </button>
                ),
              )}
              <button className="w-8 h-8 border border-[#ddd] flex items-center justify-center text-[#777] hover:border-[#555] hover:text-[#333] transition-all">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.6 0 12 0zm5.8 16.6c-.2.5-.9 1-1.5 1.1-.4.1-.8.1-1.2 0-1.1-.3-2.1-.8-3-1.5-1.7-1.4-3-3.1-3.7-5.1-.3-.9-.4-1.9-.1-2.8.2-.6.7-1.1 1.3-1.3.3-.1.6 0 .8.2l1.5 2c.2.3.2.7-.1.9l-.5.5c-.1.1-.1.3 0 .4.5.9 1.2 1.6 2.1 2.1.1.1.3.1.4 0l.5-.5c.2-.2.6-.3.9-.1l2 1.5c.2.3.3.6.1.8z" />
                </svg>
              </button>
            </div>

            {/* Shipping Info */}
            <div className="border border-[#e5e0d8] flex">
              <div className="flex-1 flex items-center gap-3 p-2 border-r border-[#e5e0d8]">
                <FiTruck size={24} className="text-[#555]" />
                <div>
                  <div className="text-[0.85rem] font-medium text-[#333]">
                    Free shipping
                  </div>
                  <div className="text-[0.78rem] text-[#888]">
                    for orders over $149
                  </div>
                </div>
              </div>
              <div className="flex-1 flex items-center gap-3 p-2">
                <FiShoppingBag size={24} className="text-[#555]" />
                <div>
                  <div className="text-[0.85rem] font-medium text-[#333]">
                    Easy Returns
                  </div>
                  <div className="text-[0.78rem] text-[#888]">
                    30 day return policy
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TABS: Description / Additional Information */}
        <div className="mt-10 border-b border-[#e5e0d8]">
          <div className="flex gap-8">
            {(["description", "additional"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-[0.95rem] font-light capitalize transition-all border-b-2 -mb-[2px] ${
                  activeTab === tab
                    ? "border-[#1a1a1a] text-[#1a1a1a]"
                    : "border-transparent text-[#888] hover:text-[#555]"
                }`}
              >
                {tab === "description"
                  ? "Description"
                  : "Additional information"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 max-w-[700px] text-[0.9rem] text-[#444] leading-7">
          {activeTab === "description" ? (
            <div className="flex flex-col gap-4">
              <p>
                {craft.description ||
                  `This beautiful ${craft.title.toLowerCase()} is a handcrafted masterpiece from ${craft.origin}. 
                                 Each piece is uniquely made by skilled artisans using traditional techniques passed down through generations. 
                                 The ${craft.category.toLowerCase()} craftsmanship showcases exceptional attention to detail and quality.`}
              </p>
              <p>
                <strong className="font-medium">Care Instructions:</strong>
              </p>
              <p>
                {craft.category === "Textile" &&
                  "Dry clean only. Keep away from direct sunlight to prevent fading."}
                {craft.category === "Pottery" &&
                  "Hand wash with mild soap. Not dishwasher safe. Handle with care."}
                {craft.category === "Woodwork" &&
                  "Dust with soft cloth. Avoid moisture and direct sunlight. Apply wood oil occasionally."}
                {craft.category === "Glasswork" &&
                  "Hand wash gently with soft cloth. Avoid sudden temperature changes."}
                {(!craft.category ||
                  (craft.category !== "Textile" &&
                    craft.category !== "Pottery" &&
                    craft.category !== "Woodwork" &&
                    craft.category !== "Glasswork")) &&
                  "Clean with soft, dry cloth. Avoid harsh chemicals. Store in cool, dry place."}
              </p>
              <p>
                <strong className="font-medium">Color Note:</strong>
              </p>
              <p>
                We do our best to display colors accurately. However, screen
                variations may cause slight differences in how colors appear.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <strong className="font-medium">Category:</strong>
                </div>
                <div>{craft.category}</div>

                <div>
                  <strong className="font-medium">Origin:</strong>
                </div>
                <div>{craft.origin}</div>

                <div>
                  <strong className="font-medium">Material:</strong>
                </div>
                <div>
                  {craft.category === "Weaving" && "Natural fibers, rattan"}
                  {craft.category === "Pottery" &&
                    "Earthenware clay, natural glazes"}
                  {craft.category === "Woodwork" &&
                    "Solid teak wood, natural finish"}
                  {craft.category === "Textile" &&
                    "100% natural silk, organic dyes"}
                  {craft.category === "Glasswork" && "Hand-blown crystal glass"}
                  {craft.category === "Fiber Art" &&
                    "Cotton cord, wooden dowel"}
                  {craft.category === "Metalwork" &&
                    "925 sterling silver, semi-precious stones"}
                  {craft.category === "Furniture" &&
                    "Natural rattan, hand-woven"}
                  {(!craft.category ||
                    ![
                      "Weaving",
                      "Pottery",
                      "Woodwork",
                      "Textile",
                      "Glasswork",
                      "Fiber Art",
                      "Metalwork",
                      "Furniture",
                    ].includes(craft.category)) &&
                    "Premium quality materials, ethically sourced"}
                </div>

                <div>
                  <strong className="font-medium">Dimensions:</strong>
                </div>
                <div>
                  {craft.category === "Furniture"
                    ? "75 x 65 x 80 cm (W x D x H)"
                    : craft.category === "Pottery"
                      ? "25 x 25 x 30 cm"
                      : craft.category === "Earthenware"
                        ? "20 x 20 x 15 cm"
                        : "Varies per item - see product images"}
                </div>

                <div>
                  <strong className="font-medium">Weight:</strong>
                </div>
                <div>
                  {craft.category === "Furniture"
                    ? "8.5 kg"
                    : craft.category === "Pottery"
                      ? "2.3 kg"
                      : craft.category === "Woodwork"
                        ? "1.8 kg"
                        : "0.5 - 2 kg"}
                </div>
              </div>
              {/* {craft.badge && (
                                <p className="mt-2"><strong className="font-medium">Badge:</strong> {craft.badge}</p>
                            )} */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
