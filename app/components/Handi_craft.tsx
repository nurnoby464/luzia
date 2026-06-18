"use client";

import { crafts } from '@/lib/products';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react'
import { FiBarChart2, FiHeart, FiSearch } from 'react-icons/fi';



const Handi_craft = () => {
    return (
        <div id='Handi_craft' className="handi-craft-page py-12 px-6 md:px-16 bg-white font-sans">

            {/* Header */}
            <div className="text-center mb-14">
                <h1 className="text-4xl md:text-5xl font-serif text-[#164b14] mb-2">
                    Handi_craft
                </h1>
                {/* <p className="text-[#e7526d] uppercase text-sm tracking-widest">
                    Artisan Collections from Around the World
                </p> */}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4 max-w-[1400px] mx-auto">

                {crafts.map((craft) => (
                    <Link key={craft.id} href={`/craft/${craft.id}`}>
                        <div

                            className="group relative overflow-hidden cursor-pointer rounded-md"
                        >

                            {/* Image */}
                            <Image
                                src={craft.image}
                                alt={craft.title}
                                width={150} height={150}
                                loading='lazy'
                                className="w-full h-[280px] object-cover transition duration-300 ease-out group-hover:scale-105"
                            />

                            {/* Dark Overlay */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition duration-300"></div>

                            {/* Overlay Content */}
                            <div className="absolute inset-0 flex flex-col justify-end p-2">

                                {/* Top Buttons */}
                                <div className="absolute top-2 right-2 flex flex-col gap-2 transform translate-x-6 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 ease-in-out">
                                    <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5]">
                                        <FiHeart />
                                    </button>
                                    <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5]">
                                        <FiSearch />
                                    </button>
                                    <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5]">
                                        <FiBarChart2 />
                                    </button>
                                </div>

                                {/* Bottom Button */}
                                <div className="translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out">
                                    <button className="w-full py-3 bg-[#387b36] text-white text-[0.85rem] font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-[#f25274]">
                                        <span>+</span>
                                        <span>Select options</span>
                                    </button>
                                </div>

                            </div>

                            {/* Hover Border */}
                            <div className="absolute inset-0 border border-transparent group-hover:border-[#e8d5a3]/40 transition pointer-events-none"></div>

                        </div>
                    </Link>
                ))}

            </div>
        </div>
    )
}

export default Handi_craft