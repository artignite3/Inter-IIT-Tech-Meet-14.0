"use client";
import React, { useState, useEffect } from "react";
import Register_card from "@/components/ps/register_card";
import GlobalNotFound from "@/app/global-not-found";
import axios from "axios";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Closed from "@/components/closed-page/closed";
import Image from "next/image";

interface ProblemSet {
  ps_id: string;
  name: string;
  company: string;
  domain: string;
  document_link: string;
  registration_deadline: string;
  isRegistered: boolean;
  members: number;
}

function page() {
  const params = useParams();
  const psLevel = params?.psLevel as string;
  const [problemSets, setProblemSets] = useState<ProblemSet[]>([]);
  const [loading, setLoading] = useState(true);
  const validLevels = ["high_prep", "mid_prep", "low_prep", "no_prep","r_i"];
  const closedLevels = ["high_prep", "mid_prep", "low_prep", "no_prep", "r_i"];
  if (!validLevels.includes(psLevel)) {
    return <GlobalNotFound />;
  }

  if(closedLevels.includes(psLevel)){
    return (
      <Closed
        title="Registrations"
        message="The registration window for all the PS of this category are now closed. Thank you for your enthusiasm and support for Inter IIT Tech Meet 14.0."
      />
    );
  }

  useEffect(() => {
    const fetchPS = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `/api/ps/by-level?level=${psLevel.toUpperCase()}`
        );
        setProblemSets(response.data);
      } catch (error) {
        console.error("Error fetching problem sets:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPS();
  }, [psLevel]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-black pt-28 sm:pt-32 pb-10 sm:pb-none relative">
        <div className="absolute inset-0 w-full h-full z-0">
          <Image
            src="/Admin_registration_bg_1.svg"
            alt="Background"
            fill
            className="object-cover object-center"
            priority
          />
        </div>
        {loading ? (
          <div className="flex justify-center relative z-10">
            <p className="text-white text-xl">Loading Problem Sets...</p>
          </div>
        ) : (
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
            {problemSets.length === 0 ? (
              <div className="flex justify-center">
                <p className="text-white text-xl">
                  No Problem Sets available for this Category.
                </p>
              </div>
            ) : (
              // This is the new responsive grid container
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                {problemSets.map((ps) => (
                  <Register_card
                    key={ps.ps_id}
                    id={ps.ps_id}
                    domain={ps.domain}
                    name={ps.name}
                    companyLogo={ps.company}
                    document={ps.document_link}
                    registered={ps.isRegistered}
                    deadline={ps.registration_deadline}
                    level={psLevel}
                    members={ps.members}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}

export default page;
