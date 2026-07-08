"use client";
import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Carousel from "./Carousel";

gsap.registerPlugin(ScrollTrigger);

// dummy data for now
const cardsData = [
  {
    id: "1",
    domain: "R&I",
    name: "Students' Academic Conference",
    companyLogo: "/ps/Slice6.svg",
    pdf: "/SAC_R&I_TechMeet14.pdf",
  },
  {
    id: "2",
    domain: "R&I",
    name: "Engineers' Conclave",
    companyLogo: "/ps/Slice7.svg",
    pdf: "/EC_R&I_TechMeet14.pdf",
  },
];

const RI = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".animate-fade", {
        opacity: 0,
        y: 50,
        duration: 1,
        stagger: 0.3,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={sectionRef} className="z-10 bg-transparent">
      <div className="max-w-6xl mx-auto animate-fade">
        <h1 className="text-2xl md:text-3xl lg:text-4xl text-[#01DA39] gothic font-bold text-primary mb-8 tracking-tight">
          Research and Innovation (R&amp;I)
        </h1>

        <div className="space-y-6 max-w-5xl md:text-md text-sm leading-relaxed animate-fade">
          <p className="text-[#9CC19D] md:text-md text-sm source-code-pro">
            These competitions focus on creativity, technical depth, and real-world impact. Participants are encouraged to explore innovative ideas, conduct research, and present their findings or solutions through the Students’ Academic Conference (SAC) and Engineers’ Conclave (EC) platforms.
          </p>
        </div>

        <div className="mt-20 flex flex-col gap-5 animate-fade">
          <h2 className="text-lg md:text-xl lg:text-2xl text-[#9CC19D] gothic font-bold mb-6">
            Listing of R&amp;I PS
          </h2>
          <Carousel cards={cardsData} />
        </div>
      </div>
    </main>
  );
};

export default RI;
