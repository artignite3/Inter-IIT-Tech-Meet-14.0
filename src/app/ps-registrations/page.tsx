"use client";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";

const destinations = [
  {
    id: "high-prep",
    label: "High Prep PS",
    link: "ps-registrations/high_prep",
  },
  { id: "mid-prep", label: "Mid Prep PS", link: "ps-registrations/mid_prep" },
  {
    id: "low-prep",
    label: "Low Prep PS",
    link: "ps-registrations/low_prep",
  },
  { id: "no-prep", label: "No Prep PS", link: "ps-registrations/no_prep" },
  { id: "r&i", label: "Research & Innovation", link: "ps-registrations/r_i" },
];

const Page = () => {
  return (
    <ProtectedRoute>
      <div className="relative gap-15 justify-center min-h-screen flex flex-col items-center pt-20 p-6">
        <Image
          src="/ps/registration-bg.svg"
          alt="Background"
          fill
          className="object-cover z-0"
          priority
        />
        <h1 className="text-5xl z-10 sm:text-6xl md:text-7xl font-bold text-[#01DA39] text-center gothic uppercase">
          Registration
        </h1>

        <div className="w-full z-10 max-w-[1100px] gap-5 flex flex-col items-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 w-full mb-5">
            {destinations.slice(0, 4).map((destination) => (
              <Link
                aria-label={destination.label}
                href={destination.link}
                key={destination.id}
                className="group relative flex items-center justify-between rounded-2xl border border-[#01da39] bg-[#012b0b] shadow-[0_0_54px_rgba(1,218,67,0.35)] px-6 py-5 sm:px-8 sm:py-6 cursor-pointer hover:bg-[#01350b] transition-all duration-300"
              >
                <p className="text-[#9CC19D] source-code-pro font-semibold text-lg sm:text-xl md:text-2xl lg:text-3xl tracking-wide transition-transform duration-300">
                  {destination.label}
                </p>
                <div className="flex items-center justify-center relative w-8 h-8 sm:w-10 sm:h-10">
                  <Image
                    src="/arrow.svg"
                    alt="Arrow"
                    width={40}
                    height={40}
                    className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300"
                  />
                </div>
              </Link>
            ))}
            {/* R&I option centered */}
            <Link
              aria-label={destinations[4].label}
              href={destinations[4].link}
              key={destinations[4].id}
              className="group relative flex items-center justify-between rounded-2xl border border-[#01da39] bg-[#012b0b] shadow-[0_0_54px_rgba(1,218,67,0.35)] px-6 py-5 sm:px-8 sm:py-6 cursor-pointer hover:bg-[#01350b] transition-all duration-300 sm:col-span-2 sm:max-w-[calc(50%-1.25rem)] sm:mx-auto"
            >
              <p className="text-[#9CC19D] source-code-pro font-semibold text-lg sm:text-xl md:text-2xl lg:text-3xl tracking-wide transition-transform duration-300">
                {destinations[4].label}
              </p>
              <div className="flex items-center justify-center relative w-8 h-8 sm:w-10 sm:h-10">
                <Image
                  src="/arrow.svg"
                  alt="Arrow"
                  width={40}
                  height={40}
                  className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300"
                />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Page;