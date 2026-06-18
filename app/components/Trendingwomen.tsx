// components/TrendingWomen.tsx
"use client";
import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { FiBarChart2, FiHeart, FiSearch } from 'react-icons/fi';
import { products } from '@/lib/products';
import Link from 'next/link';

interface Product {
    id: string;
    name: string;
    pack: string;
    price: number;
    image: string;
    hoverImage?: string;
    badge?: string;
    badgeIcon?: string;
}

const TrendingWomen = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState<string | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const cardsPerView = 5;
    const totalCards = products.length;
    const maxIndex = Math.max(0, totalCards - cardsPerView);

    const handleNext = () => {
        if (currentIndex < maxIndex) {
            setCurrentIndex(currentIndex + 1);
            scrollToIndex(currentIndex + 1);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            scrollToIndex(currentIndex - 1);
        }
    };

    const scrollToIndex = (index: number) => {
        if (scrollContainerRef.current) {
            const cardWidth = scrollContainerRef.current.children[0]?.clientWidth || 0;
            const scrollPosition = index * (cardWidth + 32);
            scrollContainerRef.current.scrollTo({
                left: scrollPosition,
                behavior: 'smooth'
            });
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('mn-MN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(price);
    };

    const visibleProducts = products.slice(currentIndex, currentIndex + cardsPerView);

    return (
        <div id='trending-women' className="w-full mx-auto bg-white shadow-[0_20px_35px_-12px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
            <div className="p-8 md:py-6">
                {/* Section Title */}
                <div className="flex justify-between items-center mb-8 pt-6">
                    <h2 className="text-[1.9rem] md:text-[1.6rem] font-extralight tracking-[-0.02em] text-[#387b36] border-l-[5px] border-l-[#f25274] pl-4 leading-tight">
                        Trending Elegant & Classy
                    </h2>
                </div>

                {/* Products Carousel with Side Buttons */}
                <div className="relative mb-10">
                    {/* Left Navigation Button */}
                    <button
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${currentIndex === 0
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-50'
                            : 'bg-white text-[#4a3b2c] hover:bg-[#fefcf9] hover:border-[#c9b69e] hover:text-[#2c241c] border border-[#e1d9d0] hover:shadow-xl'
                            }`}
                        aria-label="Previous products"
                        style={{ left: '-20px' }}
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>

                    {/* Right Navigation Button */}
                    <button
                        onClick={handleNext}
                        disabled={currentIndex >= maxIndex}
                        className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${currentIndex >= maxIndex
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-50'
                            : 'bg-white text-[#4a3b2c] hover:bg-[#fefcf9] hover:border-[#c9b69e] hover:text-[#2c241c] border border-[#e1d9d0] hover:shadow-xl'
                            }`}
                        aria-label="Next products"
                        style={{ right: '-20px' }}
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>

                    {/* Products Grid */}
                    <div
                        ref={scrollContainerRef}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2 overflow-x-auto scroll-smooth hide-scrollbar"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                        {visibleProducts.map((product) => (
                            <Link href={`/product/${product.id}`} key={product.id}>
                                <div
                                    className="group bg-white transition-all duration-200 ease-in-out overflow-hidden border border-[#f0efea] shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:-translate-y-1 hover:shadow-[0_20px_30px_-12px_rgba(0,0,0,0.08)] hover:border-[#e6dfd4] flex-shrink-0"
                                    onMouseEnter={() => setIsHovered(product.id)}
                                    onMouseLeave={() => setIsHovered(null)}
                                >
                                    <div className="bg-[#faf9f6] p-0 border-b border-[#f2efe8] flex justify-center items-center overflow-hidden relative h-[370px]">
                                        <div className="relative w-full h-full">
                                            <Image
                                            loading="lazy"
                                                src={isHovered === product.id && product.hoverImage ? product.hoverImage : product.image}
                                                alt={product.name}
                                                fill
                                                 sizes="(max-width: 768px) 100vw, 50vw" 
                                                className="object-cover transition-all duration-700 ease-in-out"
                                                style={{
                                                    transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
                                                    transitionDuration: '700ms'
                                                }}
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.src = `https://placehold.co/400x500/f7f3ee/8b7355?text=${product.name}`;
                                                }}
                                            />
                                            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>
                                            {/* Top Action Buttons */}
                                            <div className="absolute top-2 right-2 flex flex-col gap-2 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 ease-in-out">
                                                <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5] transition">
                                                    <FiHeart />
                                                </button>
                                                <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5] transition">
                                                    <FiSearch />
                                                </button>
                                                <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5] transition">
                                                    <FiBarChart2 />
                                                </button>
                                            </div>
                                            {/* Select Options Button */}
                                            <div className="absolute m-1 bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out">
                                                <button className="w-full py-3 bg-[#387b36] text-white text-[0.85rem] font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-[#f25274] transition-colors duration-200">
                                                    <span>+</span>
                                                    <span>Select options</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-4 pt-2 pb-1 bg-white">
                                        <div className="text-[1rem] font-semibold text-[#2c2b28] tracking-[-0.2px] flex justify-between items-baseline flex-wrap">
                                            {product.name}
                                            <span className="text-[0.8rem] font-light text-[#8b7a6b] bg-[#f6f3ef] px-2 py-0.5 rounded-full mt-1 tracking-wide">
                                                {product.pack}
                                            </span>
                                        </div>
                                        <div className='flex justify-between'>
                                            <div className="text-[1rem] font-normal text-[#2f2e2a] tracking-[-0.3px]">
                                                {formatPrice(product.price)}
                                                <span className="text-[1rem] font-normal mr-0.5">$</span>
                                            </div>
                                            <div className="mt-2 text-[0.75rem] text-[#ab9f92] flex items-center gap-1.5">
                                                <span className="text-[10px]">{product.badgeIcon}</span>
                                                <span>{product.badge}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Optional: Dots indicator for current position */}
                    {maxIndex > 0 && (
                        <div className="flex justify-center gap-2 mt-6">
                            {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        setCurrentIndex(idx);
                                        scrollToIndex(idx);
                                    }}
                                    className={`h-2 rounded-full transition-all duration-200 ${currentIndex === idx
                                        ? 'w-6 bg-[#f25274]'
                                        : 'w-2 bg-[#f7d5d6] hover:bg-[#f7b4b6]'
                                        }`}
                                    aria-label={`Go to slide ${idx + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TrendingWomen;