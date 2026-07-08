"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";

const MAP_VIEW_URL =
  "https://www.google.com/maps/place/Indian+Institute+of+Technology,+Patna/@25.5386149,84.849253,15z/data=!4m6!3m5!1s0x39ed577f6954a4ab:0x6ce8f1b9fc2aa02a!8m2!3d25.5356448!4d84.8512966!16s%2Fm%2F04n5dz1?entry=ttu";

const MAP_EMBED_SRC =
  "https://www.google.com/maps?q=25.5356448,84.8512966&z=15&output=embed";

export default function ContactUs() {
  const [isMapActive, setIsMapActive] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLHeadingElement>(null);

  const handleMapClick = () => {
    if (!isMapActive) setIsMapActive(true);
    else window.open(MAP_VIEW_URL, "_blank");
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(headerRef.current, {
        y: -50,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
      });

      gsap.from(cardRef.current, {
        y: 60,
        opacity: 0,
        duration: 1.5,
        delay: 0.3,
        ease: "power3.out",
      });

      gsap.to(cardRef.current, {
        boxShadow: "0 0 20px rgba(34,197,94,0.45)",
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <main
      ref={containerRef}
      className="min-h-screen w-full relative overflow-hidden"
    >
      <Image
        src="/Admin_registration_bg_2.svg"
        alt="Background"
        fill
        className="absolute object-cover z-0"
        priority
      />

      <header className="relative pt-28 pb-10 text-center z-10">
        <h1
          ref={headerRef}
          className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-semibold tracking-wide text-[#01DA39]"
          style={{
            textShadow:
              "0 0 2px rgba(34,197,94,0.8), 0 0 30px rgba(34,197,94,0.5)",
            fontFamily:
              '"Century Gothic", CenturyGothic, AppleGothic, sans-serif',
          }}
        >
          CONTACT US
        </h1>
      </header>

      <section className="relative z-10 px-4 sm:px-6 md:px-10 lg:px-16 pt-6 pb-20">
        <div className="mx-auto max-w-6xl">
          <div
            ref={cardRef}
            className="rounded-2xl border border-[#014803]/80 bg-black/10 backdrop-blur-3xl p-5 sm:p-8 md:p-10"
            style={{ boxShadow: "0 0 15px rgba(34,197,94,0.35)" }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-semibold mb-6 ml-2 sm:ml-4 text-[#91B392]">
                  GET IN TOUCH
                </h2>

                <ul className="flex flex-col gap-8 sm:gap-10">
                  <li className="flex items-start gap-6 sm:gap-8">
                    <span className="inline-flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-lg bg-[#01DA39] text-black">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 sm:h-6 sm:w-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        viewBox="0 0 24 24"
                      >
                        <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
                        <path d="m3 7 9 6 9-6" />
                      </svg>
                    </span>
                    <div>
                      <Link
                        href={"/contact-us"}
                        className="text-base sm:text-lg font-semibold text-[#91B392]"
                      >
                        Email Address
                      </Link>
                      <a
                        href="mailto:outreach.techmeet14@iitp.ac.in"
                        className=" block text-sm sm:text-base md:text-lg text-[#91B392] hover:underline break-all"
                      >
                        outreach.techmeet14@iitp.ac.in
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-6 sm:gap-8">
                    <span className="inline-flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-lg bg-[#01DA39] text-black">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 sm:h-6 sm:w-6"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM0 8h5v16H0zM8 8h4.8v2.2h.07c.67-1.26 2.3-2.6 4.73-2.6 5.06 0 6 3.33 6 7.66V24h-5v-6.9c0-1.64-.03-3.76-2.3-3.76-2.3 0-2.65 1.8-2.65 3.64V24H8z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-base sm:text-lg font-semibold text-[#91B392]">
                        LinkedIn
                      </p>
                      <Link
                        href="https://www.linkedin.com/company/14th-inter-iit-tech-meet/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className=" block text-sm sm:text-base md:text-lg text-[#91B392] hover:underline break-all"
                      >
                        linkedin.com/14th-inter-iit-tech-meet
                      </Link>
                    </div>
                  </li>

                  <li className="flex items-start gap-6 sm:gap-8">
                    <span className="inline-flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-lg bg-[#01DA39] text-black">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 sm:h-6 sm:w-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        viewBox="0 0 24 24"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle
                          cx="17.5"
                          cy="6.5"
                          r="1.2"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="text-base sm:text-lg font-semibold text-[#91B392]">
                        Instagram
                      </p>
                      <Link
                        href="https://www.instagram.com/interiit_techmeet?igsh=MWsyMGV0MmNtNmlnOQ=="
                        target="_blank"
                        rel="noopener noreferrer"
                        className=" block text-sm sm:text-base md:text-lg text-[#91B392] hover:underline break-all"
                      >
                        instagram.com/interiit_techmeet
                      </Link>
                    </div>
                  </li>

                  <li className="flex items-start gap-6 sm:gap-8">
                    <span className="inline-flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-lg bg-[#01DA39] text-black">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 sm:h-6 sm:w-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 22s7-5.33 7-12a7 7 0 0 0-14 0c0 6.67 7 12 7 12Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-base sm:text-lg font-semibold text-[#91B392]">
                        Location
                      </p>
                      <p className=" text-sm sm:text-base md:text-lg text-[#91B392]">
                        IIT Patna, Patna, Bihar, India - 801106
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="mt-10 lg:mt-0">
                <div
                  onClick={handleMapClick}
                  className="relative overflow-hidden rounded-xl bg-[#001405] border-4 border-[#0ECF3A]/80 ring-4 ring-[#01DA39]/20 cursor-pointer hover:opacity-95 transition duration-300"
                  style={{ boxShadow: "0 0 14px #0ecf3a" }}
                >
                  {!isMapActive ? (
                    <Image
                      src="/iitp_static.png"
                      alt="IIT Patna Static Map"
                      width={600}
                      height={350}
                      className="w-full h-auto aspect-[4/3] object-cover"
                    />
                  ) : (
                    <iframe
                      title="IIT Patna Map"
                      src={MAP_EMBED_SRC}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-auto aspect-[4/3]"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
