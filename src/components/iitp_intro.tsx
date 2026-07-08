"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const IITP_intro = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const subHeadingRef = useRef<HTMLDivElement>(null);
  const paragraphRef = useRef<HTMLDivElement>(null);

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
      className="relative min-h-screen bg-cover bg-center bg-[url('/iitp_bg.svg')] flex items-center"
    >
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#168b16]/50 to-[#000000]/60 sm:from-[#168b16]/40 sm:to-[#000000]/50 md:from-[#168b16]/30 md:to-[#000000]/40"></div>

      <div className="relative z-10 w-full px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-20 items-center">
          <div className="flex flex-col space-y-4 sm:space-y-6">
            <h3
              ref={headingRef}
              className="text-[#8DB48E] text-sm sm:text-base md:text-lg lg:text-xl font-light tracking-wider leading-tight"
            >
              The Host of INTER IIT TECH MEET 14.0
            </h3>

            <h1
              ref={subHeadingRef}
              className="text-[#00E635] text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight leading-none font-bohme"
            >
              IIT Patna
            </h1>
          </div>

          <div className="flex items-center">
            <p
              ref={paragraphRef}
              className="text-[#75AB6D] text-justify text-sm sm:text-base md:text-lg lg:text-xl font-light leading-relaxed tracking-wide [word-spacing:0.125rem] sm:[word-spacing:0.25rem]"
            >
              Hosting the 14th edition of the Inter IIT Tech Meet is a
              remarkable honour for IIT Patna, underscoring the institute&apos;s
              steady rise as a center of excellence in technology and
              innovation. Since its inception, IIT Patna has evolved into a
              vibrant hub of research, creativity, and collaboration, empowering
              some of the brightest minds to tackle real world challenges. This
              edition represents more than an event, it marks a new chapter in
              the history of Inter IIT competitions, blending tradition with
              progress. By bringing together visionaries and trailblazers, IIT
              Patna takes pride in carrying forward the spirit of innovation
              while setting the stage for future milestones in the Tech Meet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IITP_intro;
