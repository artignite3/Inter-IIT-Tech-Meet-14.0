"use client";
import React from "react";
import OrganisingTeam from "@/components/team/OC";
import ManagersSection from "@/components/team/Managers";
import CoordSection from "@/components/team/Coordinators";
import Image from "next/image";

const TeamPage = () => {
  const backgrounds = ["/ps/1.svg", "/ps/2.svg", "/ps/3.svg"];

  return (
    <main className="w-full min-h-screen bg-black">
      <div className="relative min-h-screen">
        <Image
          src={backgrounds[0]}
          alt="Background"
          fill
          className="object-cover z-0 opacity-55"
          priority
        />
        <div className="relative z-10">
          <OrganisingTeam />
        </div>
      </div>

      <div className="relative min-h-screen">
        <Image
          src={backgrounds[1]}
          alt="Background"
          fill
          className="object-cover z-0 opacity-55"
        />
        <div className="relative z-10">
          <ManagersSection />
        </div>
      </div>

      <div className="relative min-h-screen">
        <Image
          src={backgrounds[2]}
          alt="Background"
          fill
          className="object-cover z-0 opacity-55"
        />
        <div className="relative z-10">
          <CoordSection />
        </div>
      </div>
    </main>
  );
};

export default TeamPage;