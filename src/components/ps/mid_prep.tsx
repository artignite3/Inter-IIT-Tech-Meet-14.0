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
    domain: "Robotics",
    name: "Eternal",
    deadline: "9 November 2025",
    companyLogo: "/ps/Slice_M_1.svg",
    pdf: "/Eternal_M1_TechMeet14.pdf",
  },
  {
    id: "2",
    domain: "Product Development + AI/ML",
    name: "Adobe",
    deadline: "10 November 2025",
    companyLogo: "/ps/Slice_M_2.svg",
    pdf: "/Adobe_M2_TechMeet14.pdf",
  },
  {
    id: "3",
    domain: "Geospatial Vision-Language Model",
    name: "ISRO",
    deadline: "12 November 2025",
    companyLogo: "/ps/Slice_M_3.svg",
    pdf: "/ISRO_M3_TechMeet14.pdf",
  },
  {
    id: "4",
    domain: "VLSI Design",
    name: "ISRO",
    deadline: "14 November 2025",
    companyLogo: "/ps/Slice_M_4.svg",
    pdf: "/ISRO_M4_TechMeet14.pdf",
  },
  {
    id: "5",
    domain: "Conversation Intelligence",
    name: "Observe.AI",
    deadline: "16 November 2025",
    companyLogo: "/ps/Slice_M_5.png",
    pdf: "/ObserveAI_M5_TechMeet14.pdf",
  }
];

const MidPrep = () => {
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
          Mid Prep Problem Statements
        </h1>

        <div className="space-y-6 max-w-5xl md:text-md text-sm leading-relaxed animate-fade">
          <p className="text-[#9CC19D] md:text-md text-sm source-code-pro">
            These are the competitions that involve demonstrations or
            presentations that happen during the meet. This may require the
            preparation of some prototypes, submissions, etc., from the
            contingents as per the problem statement.
          </p>

          <p className="text-[#9CC19D] md:text-md text-sm source-code-pro">
            The problem-solving will require a sustained effort of anywhere
            between{" "}
            <span className="font-bold md:text-md text-sm text-white source-code-pro">
              2-4 weeks
            </span>{" "}
            with weekly input of{" "}
            <span className="font-bold text-white md:text-md text-sm source-code-pro">
              8-20 hours.
            </span>{" "}
          </p>
        </div>

        <div className="mt-20 flex flex-col gap-5 animate-fade">
          <h2 className="text-xl md:text-2xl lg:text-3xl text-[#9CC19D] gothic font-bold mb-6">
            Listing of Mid Prep PS
          </h2>
          <Carousel cards={cardsData} />
        </div>
      </div>
    </main>
  );
};

export default MidPrep;
