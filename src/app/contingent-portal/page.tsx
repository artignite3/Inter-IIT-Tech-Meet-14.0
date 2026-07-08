"use client";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";

const destinations = [
  {
    id: "ps-registrations",
    label: "PS Registrations",
    link: "/ps-registrations",
  },
  { id: "Accommodations", label: "Accommodations", link: "/accommodation" },
  {
    id: "admin-registration",
    label: "Admin Registration",
    link: "/admin-registration",
  },
  { id: "submission", label: "Submission", link: "/submission" },
  { id: "contention", label: "Contention", link: "/contention" },
];

const Page = () => {
  return (
    <ProtectedRoute>
      <div className="relative gap-15 justify-center bg-black min-h-screen flex flex-col items-center pt-20 p-6">
        <Image
          src="/contingent_portal/bg.svg"
          alt="Background"
          fill
          className="object-cover z-0"
          priority
        />
        <div className="absolute inset-0 bg-black/60 z-10"></div>
        <h1 className="text-5xl z-10 sm:text-6xl md:text-7xl font-bold text-[#01DA39] text-center gothic uppercase">
          Contingent Portal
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
          </div>

          <div className="w-full mx-10 sm:w-1/2 md:w-1/3">
            <Link
              aria-label={destinations[4].label}
              href={destinations[4].link}
              className="group relative flex items-center justify-between rounded-2xl border border-[#01da39] bg-[#002409] shadow-[0_0_14px_rgba(1,218,67,0.35)] px-6 py-5 sm:px-8 sm:py-6 cursor-pointer hover:bg-[#01320a] transition-all duration-300"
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
