import React from "react";
import { Mail, Linkedin, Instagram } from "lucide-react";
import Image from "next/image";

function Footer() {
  return (
    <footer className="bg-[#012721] text-white relative overflow-hidden px-6 sm:px-10 md:px-12 py-12 max-h-fit">
      <div className="absolute inset-0 w-full h-full bg-[#032923]">
        <Image
          src="/footer_background.svg"
          alt="Footer Background Logo"
          fill
          className="w-full h-full object-cover transition-transform duration-300 opacity-40 sm:opacity-70 lg:opacity-100"
          priority
        />
      </div>

      <div className="container mx-auto relative z-10">
        <div className="flex flex-col lg:flex-row justify-between items-center">
          {/* Title & tagline */}
          <div className="mb-8 lg:mb-0 lg:max-w-[50%] flex flex-col h-fit text-center lg:text-left">
            <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-[#A2D9A3]">
              Inter IIT Tech Meet 14.0
            </h1>
            <p className="mt-2 text-sm sm:text-lg md:text-xl source-code-pro">
              Resonating Cascades
            </p>

            <div className="flex justify-center lg:justify-start space-x-6 lg:mt-10 mt-6">
              <a
                href="mailto:outreach.techmeet14@iitp.ac.in"
                className="text-[#828282] hover:text-gray-400 transition-colors"
                aria-label="Email"
              >
                <Mail size={22} />
              </a>
              <a
                href="http://linkedin.com/company/14th-inter-iit-tech-meet/"
                className="text-[#828282] hover:text-gray-400 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin size={22} />
              </a>
              <a
                href="https://www.instagram.com/interiit_techmeet/"
                className="text-[#828282] hover:text-gray-400 transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={22} />
              </a>
            </div>
          </div>

          <div className="w-full lg:max-w-[45%] p-6">
            <div className="flex flex-col items-center lg:items-start justify-center gap-2 text-[#91B392] source-code-pro">
              <h3 className="font-normal text-[#cce0cc] text-lg mb-2 text-center lg:text-left">
                Quick Links
              </h3>

              <a
                href="/"
                className="hover:text-[#A2D9A3] transition-colors text-base text-center lg:text-left"
              >
                Home
              </a>
              <a
                href="/problem-statement"
                className="hover:text-[#A2D9A3] transition-colors text-base text-center lg:text-left"
              >
                Problem Statements
              </a>
              <a
                href="/faqs"
                className="hover:text-[#A2D9A3] transition-colors text-base text-center lg:text-left"
              >
                FAQs
              </a>
              <a
                href="/contact-us"
                className="hover:text-[#A2D9A3] transition-colors text-base text-center lg:text-left"
              >
                Contact Us
              </a>
              <a
                href="/team"
                className="hover:text-[#A2D9A3] transition-colors text-base text-center lg:text-left"
              >
                Team
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
