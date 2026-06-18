"use client";

import Image from "next/image";
import React from "react";
import { FiBarChart2, FiHeart, FiSearch } from "react-icons/fi";

const categories = [
  { img: "/jamdani.webp", title: "Screen-printed" },
  { img: "/2.jpg", title: "Fusion Wear" },
  { img: "/as.jpg", title: "Ethnic Style" },
  { img: "/4.jpg", title: "Jamdani" },
];

const Bestcategories = () => {
  return (
    <div className="w-full pt-2 bg-white">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:pr-26">
        {/* LEFT SIDE (VIDEO) */}
        <div className="w-full h-[500px] md:h-[700px]   overflow-hidden">
          <video
            src="/1.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="none" // ← this is enough, no loading attr needed
            className="w-full h-full object-cover"
          />
        </div>

        {/* RIGHT SIDE */}
        <div className="grid grid-cols-2 h-[500px] md:h-[700px] gap-4">
          {categories.map((item, index) => (
            <div
              key={index}
              className="relative   overflow-hidden group cursor-pointer"
            >
              {/* IMAGE */}
              <Image
                width={150}
                height={150}
                src={item.img}
                alt=""
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-110"
              />

              {/* OVERLAY */}
              <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>
              {/* Top Action Buttons */}
              <div className="absolute top-2 right-2 flex flex-col gap-2 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 ease-in-out">
                <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5] transition">
                  <FiHeart />
                </button>
                <button className="w-9 h-9 bg-white text-[#387b36]  flex items-center justify-center shadow-md hover:bg-[#f5f5f5] transition">
                  <FiSearch />
                </button>
                <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5] transition">
                  <FiBarChart2 />
                </button>
              </div>
              {/* Select Options Button */}
              <div className="absolute m-1 bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out">
                <button className="w-full py-3 bg-[#387b36] text-white text-[0.85rem] font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-[#f25274] transition-colors duration-200">
                  {/* <p> {item.title}</p> */}
                  <span>+</span>
                  <span>Select options</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Bestcategories;
