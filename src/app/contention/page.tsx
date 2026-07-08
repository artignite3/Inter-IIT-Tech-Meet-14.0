"use client";

import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import GlobalNotFound from "@/app/global-not-found";

interface ProblemStatement {
  ps_id: string;
  name: string;
  company: string;
  domain: string;
  currentContentionState: {
    presentingTeamId: string;
    state: string;
  };
  level: string;
  isLive: string;
  venue: string;
}

export default function RaiseContentions() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [eventData, setEventData] = useState<ProblemStatement[]>([]);
  const [filteredData, setFilteredData] = useState<ProblemStatement[]>([]);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await fetch("/api/ps/fetch-byUser");
        const data = await response.json();
        setEventData(data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [setEventData]);

  useEffect(() => {
  let filtered = eventData;

  if (selectedCategory && selectedCategory !== "ALL") {
    filtered = filtered.filter(
      item => item.level.toLowerCase() === selectedCategory.toLowerCase()
    );
  }

  setFilteredData(filtered);
}, [selectedCategory, eventData]);

  // return(
  //   <ProtectedRoute>
  //     <GlobalNotFound />
  //   </ProtectedRoute>
  // )

    return (
      <ProtectedRoute>
        <div className="neon-container min-h-screen relative">
          {/* Background */}
          <div className="absolute top-0 left-0 w-full h-full z-0 flex flex-col items-center justify-center">
            <Image
              src="/Admin_registration_bg_1.svg"
              alt="Abstract green glowing lines background"
              layout="fill"
              objectFit="cover"
              quality={100}
            />
          </div>

          {/* Main Content */}
          <main className="relative z-10 px-8 py-16">
            {/* Title */}
            <h1 className="neon-heading pt-24 pb-8 sm:pt-28 sm:pb-12 md:pt-32 md:pb-16">
              <span style={{ textShadow: "0 0 30px rgba(0, 255, 0, 0.8)" }}>
                CONTENTION PORTAL
              </span>
            </h1>

            {/* Dropdowns */}
            <div className="mb-12 max-w-4xl mx-auto">
              <div className="flex-1 relative">
                <button
                  onClick={() => setCategoryOpen(!categoryOpen)}
                  className="neon-dropdown w-full flex items-center justify-between"
                >
                  <span>{selectedCategory ? selectedCategory : "Problem Statement Category"}</span>
                  <ChevronDown
                    size={20}
                    className={`transform transition-transform ${
                      categoryOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {categoryOpen && (
                  <div className="absolute top-full mt-2 w-full bg-black border-2 border-green-400 rounded-xl overflow-hidden z-20">
                    <option
                      onClick={() => {
                        setSelectedCategory("ALL");
                        setCategoryOpen(false);
                      }}
                      className="px-4 py-2 hover:bg-green-400/20 cursor-pointer block w-full text-left"
                    >
                      ALL
                    </option>
                    <option
                      onClick={() => {
                        setSelectedCategory("HIGH_PREP");
                        setCategoryOpen(false);
                      }}
                      className="px-4 py-2 hover:bg-green-400/20 cursor-pointer block w-full text-left"
                    >
                      HIGH PREP
                    </option>
                    <option
                      onClick={() => {
                        setSelectedCategory("MID_PREP");
                        setCategoryOpen(false);
                      }}
                      className="px-4 py-2 hover:bg-green-400/20 cursor-pointer block w-full text-left"
                    >
                      MID PREP
                    </option>
                    <option
                      onClick={() => {
                        setSelectedCategory("LOW_PREP");
                        setCategoryOpen(false);
                      }}
                      className="px-4 py-2 hover:bg-green-400/20 cursor-pointer block w-full text-left"
                    >
                      LOW PREP
                    </option>
                    <option
                      onClick={() => {
                        setSelectedCategory("NO_PREP");
                        setCategoryOpen(false);
                      }}
                      className="px-4 py-2 hover:bg-green-400/20 cursor-pointer block w-full text-left"
                    >
                      NO PREP
                    </option>
                  </div>
                )}
              </div>

            </div>

            {/* Table */}
            <div className="bg-green-900/20 rounded-2xl p-6 backdrop-blur-sm border border-green-400/20 overflow-x-auto max-w-[80vw] mx-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-green-400/30">
                    <th className="text-left py-4 px-4 text-green-300 font-semibold text-sm">
                      No
                    </th>
                    <th className="text-left py-4 px-4 text-green-300 font-semibold text-sm">
                      PS Name
                    </th>
                    <th className="text-left py-4 px-4 text-green-300 font-semibold text-sm">
                      Current presenting Team
                    </th>
                    <th className="text-left py-4 px-4 text-green-300 font-semibold text-sm">
                      Category
                    </th>
                    <th className="text-left py-4 px-4 text-green-300 font-semibold text-sm">
                      Venue
                    </th>
                    <th className="text-left py-4 px-4 font-semibold text-sm">
                      Status
                    </th>
                    <th className="text-right py-4 px-4 text-green-300 font-semibold text-sm">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-10 text-center text-green-300 text-sm"
                      >
                        <div className="animate-pulse">Loading data...</div>
                      </td>
                    </tr>
                  ) : filteredData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-10 text-center text-red-300 text-sm"
                      >
                        User hasn’t registered in any event.
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item, idx) => (
                      <tr
                        key={item.ps_id}
                        className="border-b border-green-400/10 hover:bg-green-400/5 transition-colors"
                      >
                        <td className="py-4 px-4 text-gray-300 font-mono text-sm">
                          {String(idx + 1).padStart(2, "0")}
                        </td>
                        <td className="py-4 px-4 text-gray-300 text-sm">
                          <span>
                            {item.name == "ISRO"
                              ? `ISRO (${item.domain})`
                              : item.name}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-400 font-mono text-sm">
                          {item.currentContentionState.presentingTeamId == null
                            ? "--"
                            : item.currentContentionState.presentingTeamId}
                        </td>
                        <td className="py-4 px-4 text-gray-300 text-sm">
                          {item.level}
                        </td>
                        <td className="py-4 px-4 text-gray-400 text-sm">
                          {item.venue}
                        </td>
                        <td
                          className={`py-4 px-4 text-sm ${
                            item.isLive ? "text-green-400" : "text-red-400"
                          }`}
                        >
                          {item.isLive ? "Live" : "Offline"}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            className={`neon-button ${
                              item.isLive ? "" : "disabled"
                            }`}
                            onClick={() => {
                              if (item.isLive) {
                                const id = toast.loading("Redirecting...");
                                router.push(`/contention/${item.ps_id}`);
                                toast.dismiss(id);
                              }
                            }}
                          >
                            {item.isLive ? "Enter" : "Offline"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </main>
        </div>
      </ProtectedRoute>
    );
}
