import React from "react";
import Image from "next/image";
import Link from "next/link";

interface Card_psProps {
  domain: string;
  name: string;
  companyLogo: string;
  pdf: string;
}

const Card_ps: React.FC<Card_psProps> = ({
  domain,
  name,
  companyLogo,
  pdf,
}) => {
  return (
    <div
      className="w-full h-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl 
                 flex flex-col justify-between items-center 
                 border rounded-2xl sm:rounded-3xl overflow-hidden 
                 relative z-10 bg-white/5 backdrop-blur-xl border-white/10 
                 before:absolute before:inset-0 before:rounded-2xl sm:before:rounded-3xl 
                 before:p-[1px] before:bg-gradient-to-b before:from-white/20 before:via-transparent 
                 before:to-transparent before:-z-10 transition-transform"
    >
      {/* Image Section */}
      <div className="w-full flex justify-center items-center overflow-hidden">
        <Image
          src={companyLogo}
          alt="Company Logo"
          width={600}
          height={400}
          className="object-cover w-full h-40 sm:h-48 lg:h-56 bg-black/10"
        />
      </div>

      {/* Domain Tag */}
      <div className="w-full flex items-start px-4 sm:px-6 mt-3 sm:mt-4">
        <div
          className="border border-[#0ECF3A]/70 bg-[#002409]/70 
                     py-1 px-3 sm:py-1.5 sm:px-4 rounded-md backdrop-blur-sm"
        >
          <p className="text-[#A2D7A0] opacity-80 text-xs sm:text-sm md:text-base font-medium">
            {domain}
          </p>
        </div>
      </div>

      {/* Name + PDF Link */}
      <div
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center 
                   w-full px-4 sm:px-6 py-4 sm:py-5 gap-3 sm:gap-5"
      >
        <div className="flex flex-col justify-start flex-1 text-left">
          <h3 className="text-[#9CC19D] font-semibold text-lg sm:text-xl md:text-2xl leading-snug">
            {name}
          </h3>
        </div>

        <Link
          href={`/ps/${pdf}`}
          className="flex items-center gap-2 bg-[#01DA39]/90 
                     py-2 px-4 sm:py-2.5 sm:px-5 rounded-md cursor-pointer
                     shadow-[0_0_10px_rgba(1,218,57,0.4)] 
                     hover:bg-[#01DA39] hover:shadow-[0_0_15px_rgba(1,218,57,0.6)] 
                     transition-all duration-300 active:scale-95"
        >
          <span className="text-black font-semibold text-xs sm:text-sm">
            View PDF
          </span>
          <Image
            src="/ps/arrow.svg"
            alt="View PDF"
            width={12}
            height={12}
            className="w-3 sm:w-4 h-3 sm:h-4"
          />
        </Link>
      </div>
    </div>
  );
};

export default Card_ps;
