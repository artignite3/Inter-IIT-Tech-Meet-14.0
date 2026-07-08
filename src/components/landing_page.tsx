"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const LandingPage = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      const elements = containerRef.current.querySelectorAll(".animate-text");

      gsap.fromTo(
        elements,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.1,
          ease: "power4.inOut",
        }
      );
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className='min-h-screen bg-cover bg-center bg-[url("/landing_page_bg.svg")] flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#000701]'
    >
      <div className="flex flex-col items-center justify-center w-full gap-2 sm:gap-6 lg:gap-2 select-none max-w-6xl mx-auto">
        <h2 className="animate-text text-2xl sm:text-xl md:text-2xl lg:text-3xl font-bold text-[#9CC19D] uppercase text-center gothic">
          Welcome to
        </h2>

        <div className="text-center mt-4 lg:mt-6">
          <div className="-space-y-1 lg:-space-y-1 bohme relative animate-text">
            <h1 className="absolute inset-0 text-3xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-normal text-[#00DA3A] opacity-75 blur-[0.2625rem]">
              <span className="relative font-normal uppercase">
                THE INTER <span className="tracking-widest">IIT</span>
              </span>
            </h1>
            <h1 className="absolute inset-0 top-8 sm:top-8 md:top-10 lg:top-12 xl:top-14 text-3xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold text-[#00DA3A] opacity-75 blur-[0.2625rem]">
              <span className="relative font-normal uppercase">
                TECH MEET 14.0
              </span>
            </h1>

            <h1 className="relative text-3xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-normal text-[#00DA3A]">
              <span className="relative font-normal uppercase">
                THE INTER <span className="tracking-widest">IIT</span>
              </span>
            </h1>
            <h1 className="relative text-3xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold text-[#00DA3A]">
              <span className="relative font-normal uppercase">
                TECH MEET 14.0
              </span>
            </h1>
          </div>
        </div>

        <div className="relative source-code-pro -space-y-3 animate-text">
          <p className="text-[#A2D7A0] relative opacity-75 text-sm sm:text-base lg:text-lg text-justify max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl tracking-wide sm:tracking-wide px-2 sm:px-4">
            Get ready for the Inter IIT Tech Meet 14.0, a pinnacle of technical
            innovation and community. We&apos;re here to celebrate a tradition
            of excellence, bringing together the brightest minds to push
            technology&apos;s boundaries.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
