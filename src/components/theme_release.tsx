"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const Theme_release = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subHeadingRef = useRef<HTMLHeadingElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      });

      tl.from(headingRef.current, {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      })
        .from(
          subHeadingRef.current,
          {
            y: 40,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.5"
        )
        .from(
          paragraphRef.current,
          {
            y: 50,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
          },
          "-=0.5"
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen bg-black flex justify-center items-center px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16"
    >
      <div className="absolute inset-0 bg-[url('/theme_bg.svg')] bg-cover bg-center opacity-100"></div>

      <div className="absolute inset-0 bg-gradient-to-b from-[#001100] via-[#000000] to-[#001100] opacity-1"></div>

      <div className="relative z-10 flex flex-col text-center lg:text-left md:space-y-5 max-w-5xl mx-auto w-full">
        <h2
          ref={headingRef}
          className="text-[#91B392] text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl font-bold tracking-wide leading-tight text-center lg:text-left gothic"
        >
          Theme For This Year
        </h2>

        <h1
          ref={subHeadingRef}
          className="relative text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl 3xl:text-9xl font-normal tracking-wider text-[#01DA39] text-center lg:text-left source-code-pro"
        >
          <span className="absolute inset-0 text-[#01DA39] blur-md sm:blur-lg lg:blur-[0.2657rem] opacity-80 pointer-events-none">
            RESONATING CASCADES
          </span>
          <span className="relative uppercase">RESONATING CASCADES</span>
        </h1>

        <p
          ref={paragraphRef}
          className="text-[#A2D9A3] text-sm sm:text-sm md:text-md lg:text-lg font-[100] leading-tight tracking-tighter [word-spacing:0.125rem] sm:[word-spacing:0.25rem] source-code-pro"
        >
          “Resonating Cascades” captures the dynamic spirit of Inter IIT Tech
          Meet 14.0, the power of ideas to amplify one another and set in motion
          a chain reaction of innovations. It reflects how a single spark of
          creativity, when nurtured and shared, can trigger successive
          breakthroughs, each building on the last to create waves of progress
          that reach far beyond their origin. The word resonating evokes the
          energy and harmony born from collaboration, while cascades signify the
          momentum of discoveries flowing forward, shaping technology, society,
          and the future.
        </p>
      </div>
    </div>
  );
};

export default Theme_release;
