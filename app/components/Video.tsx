

import React from "react";

const Video = () => {
  return (
    <section id="Home_decor" className="relative w-full h-screen overflow-hidden py-10 ">
      {/* Video */}
      <video
        className="absolute top-0 left-0 w-full h-full object-cover"
        src="/handicraft.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="none"
      />

      {/* Optional Overlay (for dark effect) */}
      {/* <div className="absolute top-0 left-0 w-full h-full bg-black/30"></div> */}

      {/* Optional Content */}
      {/* <div className="relative z-10 flex items-center justify-center h-full text-white">
        <h1 className="font-[var(--font-playwrite)] text-3xl md:text-5xl">
  Handicraft
</h1>
      </div> */}
    </section>
  );
};

export default Video;