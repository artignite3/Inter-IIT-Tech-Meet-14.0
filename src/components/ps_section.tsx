"use client";
import Link from "next/link";
import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function PSSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  const challenges = [
    { id: "high", label: "High Prep PS", hash: "high-prep" },
    { id: "mid", label: "Mid Prep PS", hash: "mid-prep" },
    { id: "low", label: "Low Prep PS", hash: "low-prep" },
    { id: "no", label: "No Prep PS", hash: "no-prep" },
    { id: "r&i", label: "Research & Innovation", hash: "research-innovation" },
  ];

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".ps-heading", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".ps-heading",
          start: "top 85%",
        },
      });

      gsap.from(".ps-description", {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        delay: 0.2,
        scrollTrigger: {
          trigger: ".ps-description",
          start: "top 85%",
        },
      });

      gsap.from(".ps-card", {
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.2,
        scrollTrigger: {
          trigger: ".ps-card",
          start: "top 90%",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={sectionRef}
      className="min-h-[100vh] w-full py-8 sm:py-12 md:py-16 lg:py-20 xl:py-24 relative overflow-hidden"
    >
      <Image
        src="/ps_bg.svg"
        alt="Background"
        fill
        className="object-cover object-center z-0"
        priority
      />
      <div className="absolute top-1/2 left-1/2 w-[900px] h-[450px] bg-[radial-gradient(ellipse_at_center,_rgba(1,218,57,0.2)_0%,_rgba(1,218,57,0.0)_80%)] rounded-full blur-[90px] transform -translate-x-1/2 -translate-y-1/2"></div>

      <div className="relative flex flex-col items-start justify-center w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-32">
        <div className="relative p-3 sm:p-4 md:p-5 lg:p-6 xl:p-8 w-full flex flex-col text-left">
          <h2 className="ps-heading text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-[2.5rem] 2xl:text-5xl font-bold text-[rgba(156,193,157,0.9)] mb-3 sm:mb-4 md:mb-4 lg:mb-5 xl:mb-6 gothic">
            Ready to shape something Extraordinary?_
          </h2>
          <p className="ps-description text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-[1.5rem] text-[#7EB875] leading-relaxed tracking-wide source-code-pro">
            The problem statements for InterIIT Tech Meet 14.0 challenge
            <br />
            challenges across various levels of preparation:
          </p>
        </div>

        <div className="w-full max-w-[320px] sm:max-w-[640px] md:max-w-[768px] lg:max-w-[1024px] xl:max-w-[1180px] 2xl:max-w-[1400px] mx-auto px-2 sm:px-3 md:px-4 lg:px-6 xl:px-8 mt-6 sm:mt-8 md:mt-10 lg:mt-12 xl:mt-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8 lg:gap-10 xl:gap-12 w-full items-stretch">
            {challenges.slice(0, 4).map((challenge) => (
              <Link
                aria-label={challenge.label}
                href={`/problem-statement#${challenge.hash}`}
                key={challenge.id}
                className="ps-card group relative w-full text-black font-bold text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl rounded-xl sm:rounded-2xl md:rounded-2xl lg:rounded-3xl border border-[#01da39] bg-[#002409] cursor-pointer transition-shadow duration-300 shadow-[0_0_14px_rgba(1,218,67,0.35)] flex items-center justify-between px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 py-3 sm:py-4 md:py-4 lg:py-5 xl:py-6 h-20 sm:h-20 md:h-22 lg:h-26 xl:h-28 hover:bg-[#01320a]"
              >
                <p className="text-sm sm:text-base md:text-[1.15rem] lg:text-[1.45rem] xl:text-[1.7rem] 2xl:text-[2rem] font-semibold text-[#9CC19D] transition-transform duration-300 tracking-wide">
                  {challenge.label}
                </p>

                <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 lg:w-10 lg:h-10 xl:w-12 xl:h-12 flex items-center justify-center bg-transparent relative transition-all duration-300">
                  <Image
                    src="arrow.svg"
                    alt="Arrow"
                    width={20}
                    height={20}
                    className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 xl:w-8 xl:h-8 absolute transition-transform duration-300"
                  />
                </div>
              </Link>
            ))}
            {/* R&I option centered */}
            <Link
              aria-label={challenges[4].label}
              href={`/problem-statement#${challenges[4].hash}`}
              key={challenges[4].id}
              className="ps-card group relative w-full text-black font-bold text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl rounded-xl sm:rounded-2xl md:rounded-2xl lg:rounded-3xl border border-[#01da39] bg-[#002409] cursor-pointer transition-shadow duration-300 shadow-[0_0_14px_rgba(1,218,67,0.35)] flex items-center justify-between px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 py-3 sm:py-4 md:py-4 lg:py-5 xl:py-6 h-20 sm:h-20 md:h-22 lg:h-26 xl:h-28 hover:bg-[#01320a] md:col-span-2 md:max-w-[calc(50%-1rem)] lg:max-w-[calc(50%-1.25rem)] xl:max-w-[calc(50%-1.5rem)] md:mx-auto"
            >
              <p className="text-sm sm:text-base md:text-[1.15rem] lg:text-[1.45rem] xl:text-[1.7rem] 2xl:text-[2rem] font-semibold text-[#9CC19D] transition-transform duration-300 tracking-wide">
                {challenges[4].label}
              </p>

              <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 lg:w-10 lg:h-10 xl:w-12 xl:h-12 flex items-center justify-center bg-transparent relative transition-all duration-300">
                <Image
                  src="arrow.svg"
                  alt="Arrow"
                  width={20}
                  height={20}
                  className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 xl:w-8 xl:h-8 absolute transition-transform duration-300"
                />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PSSection;
