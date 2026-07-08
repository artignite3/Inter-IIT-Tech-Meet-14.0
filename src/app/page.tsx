"use client";
import { useEffect, useState } from "react";
import LandingPage from "@/components/landing_page";
import TerminalSection from "@/components/terminal_section";
import PSSection from "@/components/ps_section";
import IITP_intro from "@/components/iitp_intro";
import Theme_release from "@/components/theme_release";
import Preloader from "@/components/Preloader";

const lines: string[] = [
  "Hold on… teaching the servers how to run faster.",
  "Loading… because apparently patience is still a thing.",
  "One moment, we’re arguing with the database.",
  "Making things pretty for you… this takes longer than it should.",
  "Optimizing pixels… yes, every single one.",
  "Almost there… unless the internet breaks again.",
  "Loading… slower than your coffee machine.",
  "Pretend this is worth the wait.",
  "Fetching data… it’s shy today.",
  "If this takes too long, blame the intern.",
  "Loading… but in a very dramatic way.",
  "Working on it… please don’t close the tab in anger.",
  "Just a sec… rearranging ones and zeros.",
];

export default function Home() {
  const [loading, setLoading] = useState<boolean>(true);
  const randomLine = lines[Math.floor(Math.random() * lines.length)];

  useEffect(() => {
    const handleLoad = () => setLoading(false);

    if (document.readyState === "complete") {
      handleLoad();
    } else {
      window.addEventListener("load", handleLoad);
    }
    return () => window.removeEventListener("load", handleLoad);
  }, []);
  return (
    <>
      {loading ? (
        <Preloader randomLine={randomLine} />
      ) : (
        <>
          <LandingPage />
          <TerminalSection />
          <PSSection />
          <IITP_intro />
          <Theme_release />
        </>
      )}
    </>
  );
}
