"use client";

import React, { useRef, useEffect } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

export default function CoordSection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
    
  const team: { name: string; role: string; image: string; bio?: string }[] = [
    { name: "Abhishek Kumawat", role: "Coordinator", image: "/data/coordinators/abhishek.jpg", bio: "Leads logistics & events." },
    { name: "Aditya Agrawal", role: "Coordinator", image: "/data/coordinators/aditya.jpg", bio: "Handles outreach & comms." },
    { name: "Maganjot Singh", role: "Coordinator", image: "/data/coordinators/maganjot.jpg", bio: "Community manager." },
    { name: "Ananta Basudev Nanda", role: "Coordinator", image: "/data/coordinators/ananta.jpg", bio: "Design & branding lead." },
    { name: "Malavath Saikumar", role: "Coordinator", image: "/data/coordinators/saikumar.jpg", bio: "Tech & infra." },
    { name: "Koushik Kondaveti", role: "Coordinator", image: "/data/coordinators/koushik.jpg", bio: "Volunteer coordination." },
    { name: "Bhumi Garg", role: "Coordinator", image: "/data/coordinators/bhumi.jpeg", bio: "Sponsorships." },
    { name: "Abhitesh Shukla", role: "Coordinator", image: "/data/coordinators/abhitesh.jpg", bio: "Media & PR." },
    { name: "Anvitha PR", role: "Coordinator", image: "/data/coordinators/anvitha.jpeg", bio: "Creative lead." },
    { name: "Parul Garg", role: "Coordinator", image: "/data/coordinators/parul.jpg", bio: "Participant support." },
    { name: "Viraj Kulkarni", role: "Coordinator", image: "/data/coordinators/viraj.jpeg", bio: "Venue & ops." },
    { name: "Sparsh Choudhary", role: "Coordinator", image: "/data/coordinators/sparsh.jpeg", bio: "Data & analytics." },
    { name: "Prateek Gupta", role: "Coordinator", image: "/data/coordinators/prateek.jpg", bio: "Community manager." },
  ];

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".manager-card");

      gsap.from(items, {
        y: 40,
        opacity: 0,
        scale: 0.98,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 85%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      });

      // a subtle hover pop for inner content (no scale on card itself)
      items.forEach((el) => {
        const overlay = el.querySelector(".card-overlay") as HTMLElement | null;
        if (!overlay) return;
        gsap.set(overlay, { y: 12, opacity: 0 });
        el.addEventListener("mouseenter", () => {
          gsap.to(overlay, { y: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
        });
        el.addEventListener("mouseleave", () => {
          gsap.to(overlay, { y: 12, opacity: 0, duration: 0.28, ease: "power2.in" });
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 md:px-12 py-12 md:py-16 text-[#01DA39]">
      <h2 className="mt-8 md:mt-16 text-2xl md:text-4xl lg:text-5xl font-semibold text-left text-[#01DA39] gothic">
        COORDINATORS
      </h2>

      <div ref={containerRef} className="mt-8 md:mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
        {team.map((m, i) => (
          <article
           key={`${m.name}-${i}`}
            className="manager-card w-full max-w-sm mx-auto bg-transparent rounded-lg group"
            aria-label={`${m.name} card`}
          >
            <div className="relative rounded-lg overflow-hidden w-full aspect-square border border-[#9CC19D] bg-[#05160b]">
              <Image
                src={m.image}
                alt={`${m.name} profile photo`}
                width={600}
                height={600}
                className="h-full w-full object-cover transition duration-300 filter"
                sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
                priority={i === 0}
              />
            </div>

            <div className="mt-3 text-left px-1 md:px-0">
              <p className="text-lg md:text-xl tracking-tight font-bold font-mono text-[#9CC19D] truncate">
                {m.name}
              </p>
              <p className="text-sm md:text-base mt-0.5 font-mono text-[#9CC19D]">{m.role}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
