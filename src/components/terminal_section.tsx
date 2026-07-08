"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function TerminalSection() {
  const terminalContainerRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLHeadingElement>(null);
  const line2Ref = useRef<HTMLHeadingElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    if (!terminalContainerRef.current || !terminalRef.current) return;
    setIsMounted(true);

    const terminal = terminalRef.current;
    const terminalContainer = terminalContainerRef.current;

    gsap.set(terminal, { opacity: 0, y: 100 });

    let splitInstance: SplitType | null = null;
    if (paragraphRef.current) {
      splitInstance = new SplitType(paragraphRef.current, {
        types: "lines",
        lineClass: "line-paragraph",
      });
    }
    gsap.set([".line-paragraph"], { opacity: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: terminalContainer,
        start: "top 85%",
      },
    });

    function typeWriter(element: HTMLElement, text: string, speed = 0.05) {
      return gsap.to(
        {},
        {
          duration: text.length * speed,
          onStart: () => {
            gsap.set(element, { display: "block" });
          },
          onUpdate: function () {
            const progress = this.progress();
            const chars = Math.floor(progress * text.length);
            if (element) element.innerText = text.substring(0, chars);
          },
        }
      );
    }

    tl.to(terminal, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" })
      .add(typeWriter(line1Ref.current!, "The chapters of", 0.03))
      .to({}, { duration: 0.2 })
      .add(typeWriter(line2Ref.current!, "INTER IIT TECH MEET_", 0.03))
      .to({}, { duration: 0.3 })
      .to(".line-paragraph", { opacity: 1, stagger: 0.15 });

    return () => {
      if (tl.scrollTrigger) {
        tl.scrollTrigger.kill();
      }
      tl.kill();
      if (splitInstance) {
        splitInstance.revert();
      }
    };
  }, []);

  return (
    <div>
      <div
        ref={terminalContainerRef}
        className="flex items-center justify-center bg-[#000701] py-16 sm:py-20 md:py-28 lg:py-32"
      >
        <div
          ref={terminalRef}
          className={`w-[92%] sm:w-[85%] md:w-[75%] lg:w-[70%] xl:w-[65%] min-h-[70vh] sm:min-h-[75vh] md:min-h-[80vh] rounded-[22px] sm:rounded-[30px] md:rounded-[40px] lg:rounded-[50px] border-2 border-t-[70px] border-[#03b02e] shadow-[0_0_20px_3px_rgba(1,218,57,0.30)] overflow-hidden relative ${
            !isMounted ? "opacity-0" : ""
          }`}
        >
          {/* Background */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
            <Image
              src="/terminal_bg.png"
              alt="Terminal Background"
              fill
              quality={100}
              className="object-cover opacity-20"
              priority={false}
            />
          </div>

          {/* Content */}
          <div className="absolute inset-0 flex flex-col justify-center items-center px-6 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-8 md:py-12">
            <div className="w-full max-w-4xl text-left">
              <h2
                ref={line1Ref}
                className="hidden text-base sm:text-lg md:text-lg lg:text-xl text-white/90 source-code-pro"
              >
                The chapters of
              </h2>

              <h2
                ref={line2Ref}
                className="hidden mb-4 text-xl sm:text-xl md:text-2xl lg:text-[1.8rem] font-bold uppercase text-[#b9d6b5] tracking-tight drop-shadow-[0_0_12px_#b9d6b5] gothic"
              >
                INTER IIT TECH MEET_
              </h2>

              {/* Paragraph */}
              <p
                ref={paragraphRef}
                className="w-full text-xs sm:text-sm md:text-base lg:text-md text-[#91B392] leading-relaxed source-code-pro text-left"
              >
                For thirteen editions, the InterIIT Tech Meet has stood as a
                beacon of innovation, bringing together the brightest minds from
                across the IIT ecosystem to tackle challenges that shape the
                future of technology.
                <br />
                This year marks a historic milestone — the 14th edition, hosted
                for the first time at a second generation IIT, IIT Patna.
                <br />
                More than a competition, it is a tradition, a movement, and a
                celebration of ingenuity. The Tech Meet has always been the
                crucible where visionaries, problem solvers, and trailblazers
                unite to engineer solutions to real world challenges, pushing
                the boundaries of what technology can achieve.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TerminalSection;
