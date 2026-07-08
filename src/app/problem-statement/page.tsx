"use client";
import HighPrep from "@/components/ps/high_prep";
import LowPrep from "@/components/ps/low_prep";
import MidPrep from "@/components/ps/mid_prep";
import Image from "next/image";
import NoPrep from "@/components/ps/no_prep";
import RI from "@/components/ps/R&I";

const page = () => {
  const backgrounds = ["/ps/1.svg", "/ps/2.svg", "/ps/3.svg"];

  return (
    <div className="bg-black w-full overflow-hidden relative min-h-fit">
      
      <div className="w-full h-22 bg-black"></div>

      <div className="relative bg-black flex flex-col items-center justify-center md:pt-10 pt-10 px-3 sm:px-4 lg:px-6">
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl gothic font-semibold text-[#01DA39] mb-6 sm:mb-8 md:mb-10 lg:mb-12 text-center uppercase leading-tight">
            Problem Statements
          </h1>
        </div>
      </div>
      <div id="high-prep" className="relative bg-black min-h-screen flex flex-col items-center justify-center py-20 px-5 scroll-mt-20">
        <Image
          src={backgrounds[1]} 
          alt="Background"
          fill
          className="object-cover z-0 opacity-55"
          priority
        />
        <div className="relative z-10 w-full">
          <HighPrep />
        </div>
      </div>

      <div id="mid-prep" className="relative bg-black min-h-screen flex flex-col items-center justify-center py-20 px-5 scroll-mt-20">
        <Image
          src={backgrounds[0]} 
          alt="Background"
          fill
          className="object-cover z-0 opacity-55"
          priority
        />
        <div className="relative z-10 w-full">
          <MidPrep />
        </div>
      </div>

      <div id="low-prep" className="relative bg-black min-h-screen flex flex-col items-center justify-center py-20 px-5 scroll-mt-20">
        <Image
          src={backgrounds[0]} 
          alt="Background"
          fill
          className="object-cover z-0 opacity-55"
          priority
        />
        <div className="relative z-10 w-full">
          <LowPrep />
        </div>
      </div>

      <div id="no-prep" className="relative bg-black min-h-screen flex flex-col items-center justify-center py-20 px-5 scroll-mt-20">
        <Image
          src={backgrounds[0]} 
          alt="Background"
          fill
          className="object-cover z-0 opacity-55"
          priority
        />
        <div className="relative z-10 w-full">
          <NoPrep />
        </div>
      </div>

      
      <div id="research-innovation" className="relative bg-black min-h-screen flex flex-col items-center justify-center py-20 px-5 scroll-mt-20">
        <Image
          src={backgrounds[1]} 
          alt="Background"
          fill
          className="object-cover z-0 opacity-55"
          priority
        />
        <div className="relative z-10 w-full">
          <RI />
        </div>
      </div>
    </div>
  );
};

export default page;