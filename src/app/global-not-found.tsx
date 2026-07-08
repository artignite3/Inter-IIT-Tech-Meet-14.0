"use client";
import "./globals.css";
import Image from "next/image";
import Link from "next/link";
 import { useEffect, useRef } from "react";
 import { gsap } from "gsap";

export default function GlobalNotFound() {
   const containerRef = useRef<HTMLDivElement | null>(null);

   useEffect(() => {
     const ctx = gsap.context(() => {
       const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

       tl.from(".error-heading", {
         opacity: 0,
         y: -50,
         duration: 0.8,
       })
         .from(
           ".error-sub",
           { opacity: 0, y: 30, duration: 0.6 },
           "-=0.4"
         )
         .from(".error-text", { opacity: 0, y: 20, duration: 0.6 }, "-=0.4")
         .from(".error-btn", { opacity: 0, scale: 0.8, duration: 0.6 }, "-=0.3")
         .from(".error-model", { opacity: 0, x: 80, duration: 0.8 }, "-=0.4");
     }, containerRef);

     return () => ctx.revert();
   }, []);

  return (
    <html lang="en" className="font-inter">
      <body>
        <div
           ref={containerRef}
          className="flex flex-col lg:flex-row min-h-screen items-center justify-around text-white relative overflow-hidden"
        >
          <Image
            src="/not-found/bg.svg"
            alt="Background"
            fill
            className="object-cover object-center z-0"
            priority
          />

          {/* Text Section */}
          <div className="flex flex-col p-4 text-center items-center justify-center z-10">
            <h1 className="error-heading text-[#01DA39] gothic font-bold text-4xl drop-shadow-sm drop-shadow-[#01DA39] md:text-5xl lg:text-7xl">
              ERROR - 404
            </h1>
            <h2 className="error-sub text-[#9CC19D] source-code-pro text-lg tracking-wider md:text-xl lg:text-3xl mt-4">
              PAGE NOT FOUND
            </h2>
            <p className="error-text text-[#9CC19D] source-code-pro text-sm mt-4">
              Your search has ventured beyond the known universe
            </p>

            {/* Back to Home Button */}
            <Link
              aria-label="Home"
              href={`/`}
              key="1"
              className="error-btn group relative gap-3 mt-5 rounded-lg sm:rounded-xl md:rounded-xl lg:rounded-2xl border border-[#01da39] bg-[#002409] cursor-pointer transition-shadow duration-300 shadow-[0_0_14px_rgba(1,218,67,0.35)] flex items-center justify-between px-3 sm:px-3 md:px-4 lg:px-5 xl:px-6 py-2 lg:py-3 xl:py-4 hover:bg-[#01320a]"
            >
              <p className="text-sm sm:text-md md:text-lg lg:text-xl xl:text-2xl font-semibold text-[#9CC19D] transition-transform duration-300 tracking-wide">
                Back To Home
              </p>

              <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-6 md:h-6 lg:w-8 lg:h-8 xl:w-10 xl:h-10 flex items-center justify-center bg-transparent relative transition-all duration-300">
                <Image
                  src="/arrow.svg"
                  alt="Arrow"
                  width={16}
                  height={16}
                  className="w-3 h-3 sm:w-3 sm:h-3 md:w-4 md:h-4 lg:w-4 lg:h-4 xl:w-6 xl:h-6 absolute transition-transform duration-300 group-hover:translate-x-1"
                />
              </div>
            </Link>
          </div>

          {/* Model Image */}
          <div className="flex items-center justify-center mt-6 mb-10 z-10">
            <Image
              src="/not-found/model.svg"
              alt="Model"
              width={300}
              height={300}
              className="error-model object-cover z-10"
              priority
            />
          </div>
        </div>
      </body>
    </html>
  );
}
