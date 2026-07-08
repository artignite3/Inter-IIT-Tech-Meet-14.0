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
    domain: "Quant/Algorithmic Trading",
    name: "Ebullient Securities",
    companyLogo: "/ps/Slice.svg",
    pdf: "/EbullientSecurities_H1_TechMeet14.pdf",
  },
  {
    id: "2",
    domain: "STOL Aircraft Aerodynamics",
    name: "LAT Aerospace",
    companyLogo: "/ps/Slice2.svg",
    pdf: "/LATAerospace_H2_TechMeet14.pdf",
  },
  {
    id: "3",
    domain: "Agentic AI",
    name: "Pathway",
    companyLogo: "/ps/Slice3.svg",
    pdf: "/Pathway_H3_TechMeet14.pdf",
  },
  {
    id:"4",
    domain: "RF Optimization",
    name: "Arista Networks",
    companyLogo: "/ps/Slice4.png",
    pdf: "/Arista_H4_TechMeet14.pdf",
  }
];

const HighPrep = () => {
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
          High Prep Problem Statements
        </h1>

        <div className="space-y-6 max-w-5xl md:text-md text-sm leading-relaxed animate-fade">
          <p className="text-[#9CC19D] md:text-md text-sm source-code-pro">
            These are the competitions that involve proof-of-concept
            demonstration, implementation etc., that happen during the meet.
            This requires extensive preparation of any prototypes, submissions,
            etc., from the contingent as directed by the problem statement.
          </p>

          <p className="text-[#9CC19D] md:text-md text-sm source-code-pro">
            The problem solving will require sustained efforts of{" "}
            <span className="font-bold md:text-md text-sm text-white source-code-pro">
              4-10 weeks or more
            </span>{" "}
            with weekly input of{" "}
            <span className="font-bold text-white md:text-md text-sm source-code-pro">
              10-30 hours.
            </span>{" "}
            <span className="relative inline-block">
              <span className="relative z-10 md:text-md text-sm text-[#9CC19D] source-code-pro">
                A significant amount of prototyping costs/resources will be
                involved in high-prep competition.
              </span>
              <span className="absolute  bottom-0 left-0 w-full h-[2px] bg-accent"></span>
            </span>
          </p>
        </div>

        <div className="mt-20 flex flex-col gap-5 animate-fade">
          <h2 className="text-lg md:text-xl lg:text-2xl text-[#9CC19D] gothic font-bold mb-6">
            Listing of High Prep PS
          </h2>
          <Carousel cards={cardsData} />
        </div>
      </div>
    </main>
  );
};

export default HighPrep;
