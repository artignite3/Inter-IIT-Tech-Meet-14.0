"use client";

import Image from "next/image";
import LandingPage from "../../components/accommodation/page";
import ProblemStatement from "../../components/accommodation/accommodation";
import { ProtectedRoute } from "@/components/ProtectedRoute";

const page = () => {
  const backgrounds = ["/ps/1.svg", "/ps/2.svg", "/ps/3.svg"];

  return (
    <ProtectedRoute>
      <div className="bg-black w-full overflow-hidden relative">
        <div className="w-full h-30"></div>

        {/* Single background section - full height on mobile, scrollable on desktop */}
        <div className="relative min-h-screen lg:min-h-0 flex flex-col items-center justify-center py-10 px-5">
          <Image
            src={backgrounds[0]}
            alt="Background"
            fill
            className="object-cover z-0 opacity-50"
            priority
          />
          <div className="relative z-10 w-full">
            <LandingPage />
            <ProblemStatement />
          </div>
        </div>

        {/* Additional background sections - only visible on desktop */}
        <div className="hidden lg:flex relative bg-black min-h-screen flex-col items-center justify-center py-20 px-5">
          <Image
            src={backgrounds[1]}
            alt="Background"
            fill
            className="object-cover z-0 opacity-50"
            priority
          />
          <div className="relative z-10 w-full flex flex-col gap-16 md:gap-24"></div>
        </div>

        <div className="hidden lg:flex relative bg-black min-h-screen flex-col items-center justify-center py-20 px-5">
          <Image
            src={backgrounds[2]}
            alt="Background"
            fill
            className="object-cover z-0 opacity-50"
            priority
          />
          <div className="relative z-10 w-full"></div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default page;
