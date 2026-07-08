"use client";
import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Carousel from "./Carousel";

gsap.registerPlugin(ScrollTrigger);

const cardsData = [
  {
    id: "1",
    domain: "Mathematics",
    name: "STEMvibe",
    companyLogo: "/ps/StemVibe.svg",
    pdf: "/STEMvibe_N1_TechMeet14.pdf",
  },
  {
    id: "2",
    domain: "AI/ML in Healthcare",
    name: "Jilo Health",
    companyLogo: "/ps/Jilo.png",
    pdf: "/JiloHealth_N2_TechMeet14.pdf",
  },
  {
    id: "3",
    domain: "Algorithmic Optimisation",
    name: "GenuityIO",
    companyLogo: "/ps/GenuityIO.svg",
    pdf: "/GenuityIO_N3_TechMeet14.pdf",
  }
];

const NoPrep = () => {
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
          No Prep Problem Statements
        </h1>

        <div className="space-y-6 max-w-5xl md:text-md text-sm leading-relaxed animate-fade">
          <p className="text-[#9CC19D] md:text-md text-sm source-code-pro">
            These are the competitions that require on-the-spot efforts with no
            prior preparation of any prototypes, submissions, etc., from the
            contingent.
          </p>

          <p className="text-[#9CC19D] md:text-md text-sm source-code-pro">
            The problem-solving will require a sustained effort of anywhere
            between{" "}
            <span className="font-bold md:text-md text-sm text-white source-code-pro">
              1-2 days.
            </span>{" "}
          </p>
        </div>

        <div className="mt-20 flex flex-col gap-5 animate-fade">
          <h2 className="text-xl md:text-2xl lg:text-3xl text-[#9CC19D] gothic font-bold mb-6">
            Listing of No Prep PS
          </h2>
          <Carousel cards={cardsData} />
        </div>
      </div>
    </main>
  );
};

export default NoPrep;
