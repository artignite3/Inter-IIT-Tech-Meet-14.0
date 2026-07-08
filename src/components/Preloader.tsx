"use client";
import Image from "next/image";

type PreloaderProps = {
  randomLine: string;
};

export default function Preloader({ randomLine }: PreloaderProps) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-black z-[9999]">
      {/* <Image
        src="/loader.svg"
        alt="Loading..."
        width={80}
        height={80}
        className=""
        priority
      />

      <p className="mt-6 text-[#7EB875] text-center px-6 max-w-xl text-xl pixel-text">
        {randomLine}
      </p> */}
    </div>
  );
}
