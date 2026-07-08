import Image from "next/image";

const Coming_soon = () => {
  return (
    <>
      <div className="flex min-h-screen bg-[#002f11] items-center justify-center py-4 px-4 sm:py-6 md:py-8">
        <div className="flex flex-col items-center justify-center w-full gap-6 sm:gap-8 select-none">
          <div className="flex flex-col lg:flex-row items-center justify-center w-full max-w-5xl relative lg:bottom-15">
            <div className="flex-shrink-0 flex items-center justify-center mb-8 lg:mb-0 relative">
              <div className="absolute w-full h-full"></div>
              <Image
                src="/logo.svg"
                alt="IITs"
                width={200}
                height={200}
                className="w-[12rem] h-[12rem] sm:w-[15rem] sm:h-[15rem] md:w-[16rem] md:h-[16rem] lg:w-[18.75rem] lg:h-[25rem]"
              />
            </div>
            <div className="pt-0 lg:pt-10 text-center lg:text-left max-w-fit px-4 lg:px-0">
              <div className="text-[#A8CAA9] text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl 2xl:text-7xl uppercase font-extralight leading-tight">
                Inter IIT
              </div>
              <div className="text-[#A8CAA9] text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl 2xl:text-7xl uppercase font-light leading-tight">
                Tech meet
              </div>
              <div className="text-[#FFFFFF] font-bold text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl mt-2 sm:mt-3">
                14.0
              </div>
              <div className="text-[#A8CAA9] font-bold flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-base sm:text-lg md:text-xl lg:text-2xl mt-3 sm:mt-4 opacity-55">
                <span className="text-center sm:text-left">
                  IIT PATNA, Dec 11-14th
                </span>
                <div className="bg-[#A8CAA9] h-0.5 w-16 sm:w-20 md:w-24 lg:w-44"></div>
              </div>
            </div>
          </div>
          <div className="w-full flex flex-col justify-center absolute bottom-4 sm:bottom-6 items-center font-extralight tracking-wider sm:tracking-widest text-[#A8CAA9] text-sm sm:text-lg md:text-xl lg:text-2xl opacity-40 uppercase px-4">
            <p className="text-center">Innovation in Motion</p>
            <p className="text-center">Launching soon</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Coming_soon;
