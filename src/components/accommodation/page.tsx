"use client";
import React from "react";

const LandingPage = () => {
return (
<div className=" flex flex-col items-center justify-center md:pt-10 pt-10 px-3 sm:px-4 lg:px-6">
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          <h1 className="textShadow text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl gothic font-bold text-[#01DA39] mb-6 sm:mb-8 md:mb-10 lg:mb-12 text-center uppercase leading-tight"
             style={{
                    lineHeight: 1,
                    textTransform: "uppercase",
                    textShadow:
                     "0 0 4px rgba(1,218,57,0.9)" }}>
                    Accommodation
          </h1>
        </div>
        <div className="hidden lg:block mt-25 text-2xl max-w-6xl w-full mx-auto ml-8 mr-8 mb-8">
        <p className="text-[#9CC19D] text-lg sm:text-l md:text-xl lg:text-xl source-code-pro opacity-90 text-justify"
        style={{ textShadow: "0 0 4px rgba(156,193,157,0.6)",
        letterSpacing: "0.05em"
         }}>
          Select the PS Level and Problem Statement based on PS Level. Then Select the participants who need accommodation for each PS. Ensure that you click the submit button after adding all the accommodation needed and Gender.
          </p>
          </div>
      </div> 
    );
};
export default LandingPage;