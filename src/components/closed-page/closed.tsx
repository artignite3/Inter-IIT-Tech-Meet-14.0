import Image from "next/image";
import Link from "next/link";
import React from "react";

interface ClosedProps {
  title?: string;
  message?: string;
}

const Closed = ({ title, message }: ClosedProps) => {
  return (
    <div className="flex flex-col-reverse gap-5 pt-20 lg:pt-1 text-justify lg:flex-row min-h-screen items-center justify-around text-white relative overflow-hidden">
      <Image
        src="/not-found/bg.svg"
        alt="Background"
        fill
        className="object-cover object-center z-0"
        priority
      />

      {/* Text Section */}
      <div className="flex flex-col p-4 items-center lg:items-start text-center lg:text-justify justify-center z-10">
        <h1 className="error-heading text-[#01DA39] gothic font-bold text-3xl drop-shadow-sm drop-shadow-[#01DA39] md:text-5xl lg:text-7xl">
          {title}
          <br />
          CLOSED!
        </h1>

        <p className="error-subheading mt-4 lg:mt-6 text-[#9CC19D] text-base sm:text-lg md:text-xl lg:text-2xl font-medium drop-shadow-xs drop-shadow-[#01DA39] max-w-xl">
          {message}
        </p>

        {/* Back to Home Button */}
        <Link
          aria-label="Home"
          href={`/`}
          key="1"
          className="error-btn w-fit group relative gap-3 mt-5 lg:mt-8 rounded-lg sm:rounded-xl md:rounded-xl lg:rounded-2xl border border-[#01da39] bg-[#002409] cursor-pointer transition-shadow duration-300 shadow-[0_0_14px_rgba(1,218,67,0.35)] flex items-center justify-between px-3 sm:px-3 md:px-4 lg:px-5 xl:px-6 py-2 lg:py-3 xl:py-4 hover:bg-[#01320a]"
        >
          <p className="text-sm sm:text-md md:text-lg lg:text-xl xl:text-2xl font-semibold text-[#9CC19D] transition-transform duration-300 tracking-wide">
            Back To Home
          </p>

          <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-6 md:h-6 lg:w-8 lg:h-8 xl:w-10 xl:h-10 flex items-center justify-center bg-transparent relative transition-all duration-300">
            <Image
              src="/arrow.svg"
              alt="Arrow"
              width={16}
              height={16}
              className="w-3 h-3 sm:w-3 sm:h-3 md:w-4 md:h-4 lg:w-4 lg:h-4 xl:w-6 xl:h-6 absolute transition-transform duration-300 group-hover:translate-x-1"
            />
          </div>
        </Link>
      </div>

      {/* Model Image */}
      <div className="flex items-center justify-center mt-6 -mb-8 lg:mb-10 z-10">
        <Image
          src="/submission/closed-avatar.png"
          alt="Model"
          width={340}
          height={340}
          className="error-model object-cover z-10"
          priority
        />
      </div>
    </div>
  );
};

export default Closed;
