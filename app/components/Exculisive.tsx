"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const Exclusive = () => {
    const router = useRouter();

    const handleSeeMore = () => {
        router.push("/product-category/woman/cat-ethnic/cat-saree");
    };

    return (
        <div className="relative w-full h-screen overflow-hidden">
            <Image
                src="/Gemini.png"
                alt="Background"
                fill
                 sizes="(max-width: 768px) 100vw, 50vw" 
                loading="lazy"
                className="object-cover"
            />

            {/* overlay */}
            <div className="absolute inset-0 bg-black/30 z-10"></div>

            {/* button */}
            <div className="absolute bottom-8 right-8 z-20">
                <button
                    onClick={handleSeeMore}
                    className="px-6 py-3 bg-[#ef4c6e] text-white font-bold rounded-lg hover:bg-[#fa3661] transition"
                >
                    See More
                </button>
            </div>
        </div>
    );
};

export default Exclusive;