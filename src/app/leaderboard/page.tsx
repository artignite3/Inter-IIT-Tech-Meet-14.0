"use client";
import { useEffect, useState } from "react";
import { Menu } from "@headlessui/react";

type Option = {
  label: string;
  value: string;
};

type Edition = {
  label: string;
  value: string;
  options: Option[];
};

// Only keep UI-related data on frontend (no API keys or spreadsheet IDs)
const editions: Edition[] = [
  {
    label: "14th Edition",
    value: "14.0",
    options: [
      { label: "Overall", value: "Overall" },
      { label: "Ebullient Securities", value: "Ebullient Securities" },
      { label: "Arista Networks", value: "Arista Networks" },
      { label: "Pathway", value: "Pathway" },
      { label: "LAT Aerospace", value: "LAT Aerospace" },
      { label: "Eternal", value: "Eternal" },
      { label: "Adobe", value: "Adobe" },
      { label: "ISRO Geospatial", value: "ISRO_Geospatial" },
      { label: "ISRO VLSI", value: "ISRO_VLSI" },
      { label: "Observe.AI", value: "Observe.AI" },
      { label: "QTrino Labs", value: "QTrino Labs" },
      { label: "Drona Aviation", value: "Drona Aviation" },
      { label: "Game Connect (GDAI)", value: "Game Connect (GDAI)" },
      { label: "GenuityIO", value: "GenuityIO" },
      { label: "Jilo Health", value: "Jilo Health" },
      { label: "STEMvibe", value: "STEMvibe" },
      { label: "SAC", value: "SAC" },
      { label: "EC", value: "EC" },
    ],
  },
  {
    label: "13th Edition",
    value: "13.0",
    options: [
      { label: "Overall", value: "Overall" },
      { label: "IdeaForge", value: "ideaForge" },
      { label: "Untrade", value: "Untrade" },
      { label: "Pathway", value: "Pathway" },
      { label: "ISRO", value: "ISRO" },
      { label: "Dream11", value: "Dream11" },
      { label: "Bharatforge", value: "Bharatforge" },
      { label: "Adobe", value: "Adobe" },
      { label: "FedEx", value: "FedEx" },
      { label: "Insolation Energy", value: "Insolation Energy" },
      { label: "Albatross Energetics", value: "Albatross Energetics" },
      { label: "IGDC", value: "IGDC" },
      { label: "Tessalate, CMI", value: "Tessalate, CMI" },
      { label: "HBCSE, TIFR", value: "HBCSE, TIFR" },
      { label: "Rigbetel Labs", value: "Rigbetel Labs" },
      { label: "SAC", value: "SAC" },
      { label: "EC", value: "EC" },
    ],
  },
  {
    label: "12th Edition",
    value: "12.0",
    options: [
      { label: "Overall", value: "Overall" },
      { label: "Trumio", value: "Trumio" },
      { label: "DevRev", value: "DevRev" },
      { label: "JLR", value: "JLR" },
      { label: "WorldQuant", value: "WorldQuant" },
      { label: "Adobe", value: "Adobe" },
      { label: "Aptos", value: "Aptos" },
      { label: "Mphasis", value: "Mphasis" },
      { label: "Zelta", value: "Zelta" },
      { label: "Solinas", value: "Solinas" },
      { label: "PanchayatiRaj", value: "PanchayatiRaj" },
      { label: "CERT-in", value: "CERT-in" },
      { label: "IGDC", value: "IGDC" },
      { label: "SAC", value: "SAC" },
      { label: "EC", value: "EC" },
      { label: "Math", value: "Math" },
    ],
  },
];

function Page() {
  const [edition, setEdition] = useState<string>("14.0");
  const [selected, setSelected] = useState<string>("");
  const [data, setData] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentOptions =
    editions.find((e) => e.value === edition)?.options || [];

  const selectedLabel =
    currentOptions.find((opt) => opt.value === selected)?.label || "";
  const editionLabel = editions.find((e) => e.value === edition)?.label || "";

  useEffect(() => {
    if (currentOptions.length > 0 && !selected) {
      setSelected(currentOptions[0].value);
    }
  }, []);

  useEffect(() => {
    if (currentOptions.length > 0) {
      setSelected(currentOptions[0].value);
    }
  }, [edition]);

  useEffect(() => {
    if (!selected) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/leaderboard/route?edition=${encodeURIComponent(
            edition
          )}&selected=${encodeURIComponent(selected)}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch leaderboard data");
        }

        const result = await response.json();
        setData(result.data || []);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load leaderboard data");
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selected, edition]);

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden pt-25">
      <div className="absolute inset-0 opacity-30 bg-[url('/ps/registration-bg.svg')] bg-cover z-0" />

      <div className="relative z-10 container mx-auto px-4 py-8">
        <h1
          className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold text-center mb-8 md:mb-12 text-green-400 tracking-wider"
          style={{
            textShadow:
              "0 0 20px rgba(34, 197, 94, 0.8), 0 0 40px rgba(34, 197, 94, 0.5), 0 0 60px rgba(34, 197, 94, 0.3)",
          }}
        >
          LEADERBOARD
        </h1>

        <div className="flex flex-col md:flex-row gap-4 mb-8 max-w-4xl mx-auto">
          {/* Edition Dropdown */}
          <div className="relative flex-1">
            <label className="sr-only">Edition</label>
            <Menu as="div" className="relative w-full h-full text-left">
              <Menu.Button
                disabled={loading}
                className="w-full px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base rounded-lg border-2 flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                style={{
                  borderColor: "#22c55e80",
                  color: "#d1d5db",
                  background: "rgba(5, 46, 22, 0.3)",
                  backdropFilter: "blur(4px)",
                }}
              >
                <span className="truncate">{editionLabel}</span>
                <span className="text-[#22c55e] ml-2">▾</span>
              </Menu.Button>

              <Menu.Items
                className="absolute z-50 mt-2 w-full rounded-lg border-2 shadow-xl max-h-60 overflow-auto focus:outline-none"
                style={{
                  borderColor: "#22c55e80",
                  background: "#03110a",
                }}
              >
                {editions.map((ed) => (
                  <Menu.Item key={ed.value}>
                    {({ active }) => (
                      <button
                        type="button"
                        onClick={() => {
                          setEdition(ed.value);
                          setSelected("");
                        }}
                        className={`w-full text-left px-3 md:px-4 py-2 md:py-2.5 text-sm md:text-base cursor-pointer transition-colors ${
                          active
                            ? "bg-[#01DA39]/20 text-[#01DA39]"
                            : "text-[#A2D7A0]"
                        }`}
                      >
                        {ed.label}
                      </button>
                    )}
                  </Menu.Item>
                ))}
              </Menu.Items>
            </Menu>
          </div>

          {/* Problem Statement Dropdown */}
          <div className="relative flex-1">
            <label className="sr-only">Problem Statement Category</label>
            <Menu as="div" className="relative w-full h-full text-left">
              <Menu.Button
                disabled={loading}
                className="w-full px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base rounded-lg border-2 flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                style={{
                  borderColor: "#22c55e80",
                  color: selectedLabel ? "#d1d5db" : "#A2D7A099",
                  background: "rgba(5, 46, 22, 0.3)",
                  backdropFilter: "blur(4px)",
                }}
              >
                <span className="truncate">
                  {selectedLabel || "Problem Statement Category"}
                </span>
                <span className="text-[#22c55e] ml-2">▾</span>
              </Menu.Button>

              <Menu.Items
                className="absolute z-50 mt-2 w-full rounded-lg border-2 shadow-xl max-h-60 overflow-auto focus:outline-none"
                style={{
                  borderColor: "#22c55e80",
                  background: "#03110a",
                }}
              >
                {currentOptions.map((opt) => (
                  <Menu.Item key={opt.value}>
                    {({ active }) => (
                      <button
                        type="button"
                        onClick={() => setSelected(opt.value)}
                        className={`w-full text-left px-3 md:px-4 py-2 md:py-2.5 text-sm md:text-base cursor-pointer transition-colors ${
                          active
                            ? "bg-[#01DA39]/20 text-[#01DA39]"
                            : "text-[#A2D7A0]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    )}
                  </Menu.Item>
                ))}
              </Menu.Items>
            </Menu>
          </div>
        </div>

        {loading ? (
          <div className="text-center text-gray-500 mt-12">
            <p className="text-sm md:text-lg">Loading...</p>
          </div>
        ) : error ? (
          <div className="text-center text-red-500 mt-12">
            <p className="text-sm md:text-lg">{error}</p>
          </div>
        ) : data?.length > 0 ? (
          <div className="max-w-5xl mx-auto">
            <div className="bg-gradient-to-b from-green-900/20 to-green-950/20 backdrop-blur-md rounded-xl md:rounded-2xl border-2 border-green-600/30 overflow-hidden">
              <div className="grid grid-cols-[60px_1fr_80px] sm:grid-cols-[80px_1fr_100px] md:grid-cols-[100px_1fr_150px] gap-2 sm:gap-3 md:gap-4 px-3 sm:px-4 md:px-6 py-3 md:py-4 bg-green-900/30 border-b border-green-600/50">
                <div className="text-gray-300 font-semibold text-sm sm:text-base md:text-lg">
                  No
                </div>
                <div className="text-gray-300 font-semibold text-sm sm:text-base md:text-lg">
                  IIT Name
                </div>
                <div className="text-gray-300 font-semibold text-sm sm:text-base md:text-lg text-right">
                  Points
                </div>
              </div>

              <div className="divide-y divide-green-900/30">
                {data.map((item: any, idx: number) => {
                  const position = idx + 1;
                  const isOverall = selected === "Overall";
                  const isTop3 = isOverall && position <= 3;
                  const ribbonColor =
                    position === 1
                      ? "rgb(234, 179, 8)"
                      : position === 2
                      ? "rgb(156, 163, 175)"
                      : "rgb(234, 88, 12)";

                  const gradientOverlay =
                    position === 1
                      ? "linear-gradient(to right, rgba(234, 179, 8, 0.3), rgba(202, 138, 4, 0.2), transparent)"
                      : position === 2
                      ? "linear-gradient(to right, rgba(156, 163, 175, 0.3), rgba(107, 114, 128, 0.2), transparent)"
                      : "linear-gradient(to right, rgba(234, 88, 12, 0.3), rgba(194, 65, 12, 0.2), transparent)";

                  return (
                    <div
                      key={idx}
                      className={`grid grid-cols-[60px_1fr_80px] sm:grid-cols-[80px_1fr_100px] md:grid-cols-[100px_1fr_150px] gap-2 sm:gap-3 md:gap-4 px-3 sm:px-4 md:px-6 py-3 md:py-4 relative overflow-visible
                                 ${
                                   position % 2 === 0
                                     ? "bg-green-950/10"
                                     : "bg-green-950/20"
                                 }`}
                      style={{
                        clipPath:
                          "polygon(8px 0%, 100% 0%, 100% 100%, 0% 100%, 0% 8px)",
                      }}
                    >
                      {isTop3 && (
                        <>
                          <div className="absolute left-0 top-0 bottom-0 w-14 sm:w-16 md:w-20 overflow-hidden pointer-events-none z-[5]">
                            <div
                              className="absolute left-0 top-0 bottom-0 w-full transform -skew-x-[30deg] -translate-x-4 sm:-translate-x-5 md:-translate-x-6"
                              style={{
                                background: ribbonColor,
                              }}
                            />
                          </div>

                          {/* Gradient overlay spanning the full row */}
                          <div
                            className="absolute inset-0 pointer-events-none z-[1]"
                            style={{
                              background: gradientOverlay,
                            }}
                          />
                        </>
                      )}

                      <div
                        className={`relative z-10 text-sm sm:text-base md:text-lg font-medium ${
                          isTop3 ? "text-white" : "text-gray-400"
                        }`}
                      >
                        {String(position).padStart(2, "0")}
                      </div>
                      <div className="relative z-10 text-sm sm:text-base md:text-lg text-gray-200 truncate">
                        {item.name}
                      </div>
                      <div className="relative z-10 text-sm sm:text-base md:text-lg font-bold text-right text-gray-200">
                        {item.value}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-12">
            <p className="text-sm md:text-lg">No data available</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Page;
