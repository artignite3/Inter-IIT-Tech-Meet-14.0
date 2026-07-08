"use client";

import React, { useRef, useEffect } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

export default function OrganisingTeam() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  const team = [
    { name: "Shivank Goyal", role: "Convener", image: "/data/convener/shivank.jpeg", bio: "Co-convener" },
    { name: "Vinayak Goyal", role: "Convener", image: "/data/convener/vinayak.jpg", bio: "Lead convener" }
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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 md:py-20 text-[#01DA39]">
      <h1 className="text-center font-extrabold text-3xl sm:text-5xl md:text-6xl lg:text-7xl tracking-wide text-[#01DA39] drop-shadow-md md:drop-shadow-lg mt-20 gothic">
        MEET OUR TEAM
      </h1>

      <h2 className="mt-10 sm:mt-16 md:mt-28 text-2xl sm:text-4xl md:text-5xl font-semibold text-left text-[#01DA39] drop-shadow-sm gothic">
        OVERALL COORDINATORS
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