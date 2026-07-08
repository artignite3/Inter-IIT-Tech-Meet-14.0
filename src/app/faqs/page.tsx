"use client";
import Image from "next/image";
import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const faqs = [
  {
    question: "Can I register in more than 1 PS?",
    answer:
      "Yes, you can  register for more than one Problem Statement (PS) at a time. But the presentation schedule could overlap for some Problem Statements.",
  },
  {
    question: "Is there a registration fee?",
    answer: "Yes , there is a registration fee for participating in the event according to the Rulebook for this year's edition",
  },
  {
    question: "Can I participate individually?",
    answer:
      "No, participation is only allowed in teams as per the event guidelines.",
  },
  {
    question: "How do I submit my solution?",
    answer:
      "You can submit your solution through the official portal before the deadline mentioned in the problem statement.",
  },
  {
    question: "Will there be a certificate?",
    answer:
      "Yes, all participants will receive a certificate upon successful completion.",
  },
  {
    question: "Can I change my team members later?",
    answer:
      "No, team members cannot be changed after registration is complete.",
  },
  {
    question: "Where can I find more details?",
    answer:
      "All details are available on the official website and in the problem statement documents.",
  },
];

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const faqTextColor = "text-[#A2D7A0]";
  const faqBgColor = "bg-[#002409]";
  const faqRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate the section fade-in when it enters viewport
      gsap.from(".faq-item", {
        opacity: 0,
        y: 30,
        duration: 0.6,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: faqRef.current,
          start: "top 85%",
        },
      });

      // Animate heading glow effect
      gsap.from(".faq-heading", {
        opacity: 0,
        y: -30,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: faqRef.current,
          start: "top 90%",
        },
      });
    }, faqRef);

    return () => ctx.revert();
  }, []);

  // Animate each FAQ open/close
  useEffect(() => {
    if (openIndex !== null) {
      gsap.fromTo(
        `.faq-answer-${openIndex}`,
        { opacity: 0, y: -10, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: "power1.out" }
      );
    }
  }, [openIndex]);

  return (
    <section
      ref={faqRef}
      className="w-full min-h-screen flex flex-col lg:flex-row relative overflow-hidden pt-20 sm:pt-24 pb-16 px-4 sm:px-6 lg:px-8"
    >
      {/* Background image */}
      <div className="fixed inset-0 w-full h-full z-0">
        <Image
          src="/faq/faq-bg.svg"
          alt="Background"
          fill
          className="object-cover object-center z-0"
          priority
        />
      </div>

      {/* Left SVG illustration */}
      <div className="flex-1 flex items-start lg:items-center justify-center z-10 w-full lg:w-1/2 mb-8 lg:mb-0 lg:sticky lg:top-24 lg:self-start">
        <Image
          src="/faq/faq-mobile.svg"
          alt="FAQ"
          width={750}
          height={750}
          priority
          className="hidden lg:block w-full max-w-[500px] xl:max-w-[650px] 2xl:max-w-[750px] h-auto relative z-10"
          style={{ objectFit: "contain", height: "auto" }}
        />
        <Image
          src="/faq/faq-mobile.svg"
          alt="FAQ Mobile"
          width={900}
          height={900}
          priority
          className="lg:hidden w-full max-w-[400px] sm:max-w-[500px] md:max-w-[600px] h-auto relative z-10"
          style={{ objectFit: "contain" }}
        />
      </div>

      {/* Right FAQ box */}
      <div className="flex-1 flex flex-col items-center justify-start z-10 w-full lg:w-1/2 lg:pl-8">
        <h2
          className="faq-heading text-xl gothic sm:text-2xl lg:text-3xl xl:text-4xl font-bold mb-6 lg:mb-8 text-[#01DA39] neon-text text-center"
          style={{
            textShadow: "0 0 3px #00ff7f",
          }}
        >
          Frequently Asked Questions
        </h2>
        <div className="rounded-xl border border-[#00ff7f55] p-4 sm:p-6 lg:p-8 w-full max-w-full sm:max-w-2xl backdrop-blur-sm">
          <div className="space-y-3 sm:space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="faq-item w-full">
                <button
                  className={`w-full source-code-pro flex flex-col items-start justify-between px-3 sm:px-4 lg:px-6 py-3 sm:py-3 rounded-md border border-[#0ECF3A] ${faqBgColor} hover:bg-[#0a120ce0] transition-all outline-none text-left`}
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  aria-expanded={openIndex === i}
                  aria-label={faq.question}
                >
                  <div className="flex w-full items-center justify-between gap-3">
                    <span
                      className={`${faqTextColor} font-mono text-left text-sm sm:text-base lg:text-md opacity-55 flex-1 leading-relaxed source-code-pro`}
                    >
                      {faq.question}
                    </span>
                    <span
                      className={`${faqTextColor} text-xl sm:text-2xl font-bold select-none transition-transform opacity-55 flex-shrink-0`}
                      style={{
                        transform: openIndex === i ? "rotate(45deg)" : "none",
                      }}
                    >
                      {openIndex === i ? "×" : "+"}
                    </span>
                  </div>
                  {openIndex === i && (
                    <div
                      className={`faq-answer-${i} w-full mt-2 px-1 sm:px-2 lg:px-3 py-3 sm:py-3 rounded-lg bg-[#002409]`}
                    >
                      <p
                        className={`${faqTextColor} source-code-pro opacity-55 font-mono text-sm sm:text-base lg:text-md leading-relaxed`}
                      >
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
