"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Params = {
    gender: string;
    mainCategory: string;
    subCategory: string;
};

type PageProps = {
    params: Promise<Params>;
};

// Mock product data
const mockProducts = [
    {
        id: 1,
        name: "Letula (2pc)",
        price: "4,180.00৳",
        sku: "AWPLKT01180126",
        colors: ["#f5e6c8"],
        image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&q=80",
    },
    {
        id: 2,
        name: "Maliha (2 PC)",
        price: "4,136.00৳",
        sku: "AWPKT01890226",
        colors: ["#7ab3d4"],
        image: "https://images.unsplash.com/photo-1594938298603-c8148c4b4505?w=400&q=80",
    },
    {
        id: 3,
        name: "Arlina (2 PC)",
        price: "4,488.00৳",
        sku: "AWPKT01930326",
        colors: ["#e87fac"],
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80",
    },
    {
        id: 4,
        name: "Aureza (2 PC)",
        price: "5,060.00৳",
        sku: "AWPKT01950326",
        colors: ["#f0ece4"],
        image: "https://images.unsplash.com/photo-1614093302611-8efc8c009f5c?w=400&q=80",
    },
    {
        id: 5,
        name: "Roshia (2 PC)",
        price: "4,400.00৳",
        sku: "AWPKT01940326",
        colors: ["#f0ece4", "#e87fac"],
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80",
    },
    {
        id: 6,
        name: "Zariya (2 PC)",
        price: "4,250.00৳",
        sku: "AWPKT01960326",
        colors: ["#d4a0c0"],
        image: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=400&q=80",
    },
    {
        id: 7,
        name: "Nadia (2 PC)",
        price: "3,980.00৳",
        sku: "AWPKT01970326",
        colors: ["#8db4a0"],
        image: "https://images.unsplash.com/photo-1619086303291-0ef7699e4b31?w=400&q=80",
    },
    {
        id: 8,
        name: "Sana (2 PC)",
        price: "4,600.00৳",
        sku: "AWPKT01980326",
        colors: ["#c9b8d8"],
        image: "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=400&q=80",
    },
    {
        id: 9,
        name: "Hina (2 PC)",
        price: "4,320.00৳",
        sku: "AWPKT01990326",
        colors: ["#f5d0a0"],
        image: "https://images.unsplash.com/photo-1576185850227-1f72b7f8d189?w=400&q=80",
    },
    {
        id: 10,
        name: "Meera (2 PC)",
        price: "4,750.00৳",
        sku: "AWPKT02000326",
        colors: ["#a8c4d8", "#f0ece4"],
        image: "https://images.unsplash.com/photo-1569939959975-3ebe32b86c69?w=400&q=80",
    },
];

const subCategories = [
    "All DAILY PRET",
    "4 PC SET",
    "1 PC KURTI",
    "2PC KAMEEZ & ORNA",
    "2PC KAMEEZ & TROUSER",
    "2 PC KAMEEZ AND ORNA/TROUSER",
    "3 PC KAMEEZ, TROUSER & ORNA",
    "CO-ORDS",
    "ETHNIC FROCK",
];

const formatLabel = (slug: string) =>
    slug
        .replace(/^cat-/, "")
        .replace(/-/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

// Grid icon helper
function GridIcon({ cols }: { cols: number }) {
    const count = Math.min(cols, 4);
    const size = 3;
    const gap = 1;
    const total = count * size + (count - 1) * gap;

    return (
        <svg width={total + 2} height={total + 2} viewBox={`0 0 ${total + 2} ${total + 2}`}>
            {Array.from({ length: count }).map((_, col) =>
                Array.from({ length: count }).map((_, row) => (
                    <rect
                        key={`${col}-${row}`}
                        x={1 + col * (size + gap)}
                        y={1 + row * (size + gap)}
                        width={size}
                        height={size}
                        fill="currentColor"
                    />
                ))
            )}
        </svg>
    );
}

// Map display tab label → URL slug
const tabToSlug: Record<string, string> = {
    "All DAILY PRET": "all-daily-pret",
    "4 PC SET": "cat-4-pc-set",
    "1 PC KURTI": "cat-1-pc-kurti",
    "2PC KAMEEZ & ORNA": "cat-2pc-kameez-orna",
    "2PC KAMEEZ & TROUSER": "cat-2pc-kameez-trouser",
    "2 PC KAMEEZ AND ORNA/TROUSER": "cat-2pc-kameez-and-orna-trouser",
    "3 PC KAMEEZ, TROUSER & ORNA": "cat-3pc-kameez-trouser-orna",
    "CO-ORDS": "cat-co-ords",
    "ETHNIC FROCK": "cat-ethnic-frock",
};

// Inner component that receives resolved params
function CategoryPageContent({ gender, mainCategory, subCategory }: Params) {
    const router = useRouter();
    const [onSaleOnly, setOnSaleOnly] = useState(false);
    const [sortBy, setSortBy] = useState("Sort by latest");
    const [showCount, setShowCount] = useState(20);
    const [gridCols, setGridCols] = useState(5);

    const breadcrumbGender = formatLabel(gender);
    const breadcrumbMain = formatLabel(mainCategory);
    const breadcrumbSub = formatLabel(subCategory);

    // Breadcrumb hrefs
    const genderHref = `/product-category/${gender}`;
    const mainHref = `/product-category/${gender}/${mainCategory}`;

    // Derive active tab from current subCategory slug
    const activeTab =
        Object.entries(tabToSlug).find(([, slug]) => slug === subCategory)?.[0] ?? "CO-ORDS";

    const handleTabClick = (tab: string) => {
        const slug = tabToSlug[tab];
        if (slug) {
            router.push(`/product-category/${gender}/${mainCategory}/${slug}`);
        }
    };

    const gridColsMap: Record<number, string> = {
        2: "grid-cols-2",
        3: "grid-cols-3",
        4: "grid-cols-4",
        5: "grid-cols-5",
        6: "grid-cols-6",
    };

    return (
        <div className="min-h-screen bg-white font-sans text-sm text-gray-800 pt-10">
            {/* Breadcrumb */}
            <div className="px-6 py-3 text-xs text-gray-500 flex items-center gap-1">
                <Link href="/" className="hover:underline cursor-pointer">
                    Home
                </Link>
                <span className="text-gray-400">›</span>
                <Link href={genderHref} className="hover:underline cursor-pointer uppercase">
                    {breadcrumbGender}
                </Link>
                <span className="text-gray-400">›</span>
                <Link href={mainHref} className="hover:underline cursor-pointer uppercase">
                    {breadcrumbMain}
                </Link>
                <span className="text-gray-400">›</span>
                {/* Current page — no link */}
                <span className="uppercase font-medium text-gray-700">{breadcrumbSub}</span>
            </div>

            {/* Page Title */}
            <div className="px-6 pb-4 flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-wide uppercase text-gray-900">
                    {breadcrumbSub}
                </h1>
                <button className="flex items-center gap-1 text-xs text-gray-600 border border-gray-300 px-3 py-1.5 hover:bg-gray-50 transition">
                    <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"
                        />
                    </svg>
                    Show filters
                </button>
            </div>

            {/* Sub-category Tabs */}
            <div className="px-6 border-b border-gray-200">
                <div className="flex flex-wrap gap-x-1 gap-y-1">
                    {subCategories.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => handleTabClick(tab)}
                            className={`px-3 py-2 text-xs uppercase tracking-wide transition whitespace-nowrap ${activeTab === tab
                                ? "border border-gray-800 bg-white font-semibold text-gray-900"
                                : "text-gray-600 hover:text-gray-900 border border-transparent"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Toolbar */}
            <div className="px-6 py-3 flex items-center justify-between border-b border-gray-100">
                {/* Grid View Icons */}
                <div className="flex items-center gap-1.5">
                    {[2, 3, 4, 5, 6].map((cols) => (
                        <button
                            key={cols}
                            onClick={() => setGridCols(cols)}
                            className={`p-1 rounded transition ${gridCols === cols ? "text-gray-900" : "text-gray-400 hover:text-gray-700"
                                }`}
                            title={`${cols} columns`}
                        >
                            <GridIcon cols={cols} />
                        </button>
                    ))}
                </div>

                {/* Right Controls */}
                <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={onSaleOnly}
                            onChange={(e) => setOnSaleOnly(e.target.checked)}
                            className="w-3.5 h-3.5 accent-gray-800"
                        />
                        Show only products on sale
                    </label>

                    <div className="flex items-center gap-1 text-xs text-gray-600">
                        <span className="font-medium">Sort by</span>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="border-0 text-xs text-gray-800 font-semibold focus:outline-none cursor-pointer bg-transparent"
                        >
                            <option>Sort by latest</option>
                            <option>Sort by price: low to high</option>
                            <option>Sort by price: high to low</option>
                            <option>Sort by popularity</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-gray-600">
                        <span className="font-medium">Show</span>
                        <select
                            value={showCount}
                            onChange={(e) => setShowCount(Number(e.target.value))}
                            className="border-0 text-xs text-gray-800 font-semibold focus:outline-none cursor-pointer bg-transparent"
                        >
                            <option value={20}>20</option>
                            <option value={40}>40</option>
                            <option value={60}>60</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Product Grid */}
            <div className={`px-6 py-6 grid gap-6 ${gridColsMap[gridCols] ?? "grid-cols-5"}`}>
                {mockProducts.slice(0, showCount).map((product) => (
                    <div key={product.id} className="group cursor-pointer">
                        {/* Product Image */}
                        <div className="relative overflow-hidden bg-[#f5f0ea] aspect-[3/4] mb-3">
                            <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                            />
                        </div>

                        {/* Product Info */}
                        <div>
                            <h3 className="text-sm font-medium text-gray-900 mb-1">{product.name}</h3>
                            <p className="text-sm text-gray-700 mb-2">{product.price}</p>

                            {/* Color Swatches */}
                            <div className="flex gap-1.5 mb-2">
                                {product.colors.map((color, i) => (
                                    <span
                                        key={i}
                                        className="w-3.5 h-3.5 rounded-sm border border-gray-300 inline-block"
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>

                            {/* SKU */}
                            <p className="text-[10px] text-gray-400 uppercase tracking-wide">
                                SKU&nbsp;&nbsp;{product.sku}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ✅ Next.js 15: params is a Promise — must be unwrapped with React.use()
export default function Page({ params }: PageProps) {
    const resolvedParams = use(params);
    return <CategoryPageContent {...resolvedParams} />;
}