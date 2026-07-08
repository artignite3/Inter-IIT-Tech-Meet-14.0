"use client";

import { useState, useEffect, use } from "react";
import { useParams } from "next/navigation";
import AddContentionModal from "@/components/contention/pop-up";
import GlobalNotFound from "@/app/global-not-found";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import axios from "axios";
import Image from "next/image";
import { useSocket } from "@/contexts/SocketContext";
import {
  EventStatusUpdateData,
  ContentionStateUpdateData,
  ContentionDecisionData,
  NewContentionData,
} from "@/types/socket";
import ContentionCard from "@/components/contention/card";
import ContentionModal from "@/components/contention/model";
import { useAuth } from "@/contexts/AuthContext";

interface ContentionState {
  state: "Inactive" | "Active" | "Paused";
  timerEndTime: number | null;
  presentingTeamId: string | null;
  timeRemainingOnPause: number;
}

export interface Contention {
  presented_to: string;
  presented_at: string;
  contention_id: string;
  subject: string;
  description: string;
  status: "InQueue" | "Accepted" | "Rejected";
}

export interface PopUpProp {
  allotted_ID: string;
  isRegistered: boolean;
  ps: {
    name: string;
    domain: string;
    company: string;
    currentContentionState: ContentionState;
  };
  contentionsLeft: number;
}

export interface PageData extends PopUpProp {
  contentions: Contention[];
  user_id: string;
}

export default function ContentionsPage() {
  const params = useParams();
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState("All");
  const [pageData, setPageData] = useState<PageData>();
  const [contentions, setContentions] = useState<Contention[]>([]);
  const psID = params?.psID as string;
  const { isConnected, socket, joinPsRoom, leavePsRoom } = useSocket();
  const [timeLeft, setTimeLeft] = useState("00:00");
  const [eventStatus, setEventStatus] = useState<boolean>(false);
  const [contentionCount, setContentionCount] = useState<number>(0);
  const [currentContentionState, setCurrentContentionState] =
    useState<ContentionState | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [presentingTeam, setPresentingTeam] = useState<string | null>(null);
  const { user } = useAuth();

  const selectedContention = contentions.find(
    (c) => c.contention_id === selectedId
  );

  if (!params || statusCode === 404) {
    return <GlobalNotFound />;
  }

  useEffect(() => {
    if (isConnected && socket && psID && user) {
      //console.log("Joining PS Room:", psID, "for user:", user.id);
      joinPsRoom(psID, user.id);
    }
  }, [isConnected, socket, psID, joinPsRoom, user]);

  useEffect(() => {
    if (!isConnected && socket && psID && user) {
      leavePsRoom(psID, user.id);
    }
  }, [isConnected, socket, psID, leavePsRoom, user]);

  useEffect(() => {
    const fetchData = async () => {
      if (!params) {
        setStatusCode(404);
        return;
      }
      try {
        const response = await axios.post("/api/ps/userVerify", {
          psID,
        });
        setStatusCode(response.status);
        setPageData(response.data);
        setContentions(response.data.contentions);
        setEventStatus(response.data.ps.isLive || false);
        const initialState = response.data.ps
          .currentContentionState as ContentionState;
        setCurrentContentionState(initialState);
        setContentionCount(response.data.contentionsLeft);
        //console.log(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);

        if (axios.isAxiosError(error) && error.response) {
          setStatusCode(error.response.status);
        } else {
          setStatusCode(500);
        }
      }
    };

    fetchData();
  }, [psID]);

  useEffect(() => {
    if (!socket) return;

    const handleEventStatusUpdate = (data: EventStatusUpdateData) => {
      setEventStatus(data.isLive);
      toast.info(`Event is now ${data.isLive ? "LIVE" : "OFFLINE"}`);
    };

    const handleDecision = (data: ContentionDecisionData) => {
      //console.log("Decision Received:", data);

      setContentions((prev) =>
        prev.map((c) =>
          c.contention_id === data.contention_id
            ? { ...c, status: data.status }
            : c
        )
      );

      if (data.contentionsLeft !== undefined) {
        setPageData((prev) =>
          prev ? { ...prev, contentionsLeft: data.contentionsLeft } : undefined
        );
      }
      setContentionCount(data.contentionsLeft);

      toast.info(`Contention ${data.status}: Check your list.`);
    };

    const handleNewContention = (data: NewContentionData) => {
      //console.log("New Contention Event Received:", data);

      if (!pageData) {
        console.warn("PageData is missing, cannot verify ownership.");
        return;
      }

      const socketUserId = data.user_id;
      const localUserId = pageData.user_id;

      //console.log(`Checking Ownership: SocketUserId='${socketUserId}' vs LocalUserId='${localUserId}'`);

      if (socketUserId === localUserId) {
        //console.log("Match found Adding to list...");

        setContentions((prev) => {
          if (prev.find((c) => c.contention_id === data.contention_id))
            return prev;

          const newContention: Contention = {
            contention_id: data.contention_id,
            subject: data.subject,
            description: data.description || "",
            status: data.status,
            presented_to: data.presented_to,
            presented_at: data.presented_at,
          };
          return [newContention, ...prev];
        });

        setPageData((prev) =>
          prev
            ? {
                ...prev,
                contentionsLeft: Math.max(0, prev.contentionsLeft - 1),
              }
            : undefined
        );

        toast.success("Contention submitted successfully!");
      } else {
        console.warn(
          "Ownership Mismatch: This contention belongs to another team."
        );
      }
    };

    const handleContentionStateUpdate = (
      data: ContentionStateUpdateData | null
    ) => {
      if (data) {
        setCurrentContentionState(data as unknown as ContentionState);
      }
      //console.log("Contention state updated via socket:", data?.state);
    };

    const handlePresentingTeam = (teamId : string | null) => {
      //console.log("Presenting Team Updated:", data);
      setPresentingTeam(teamId || "");
    };
    socket.on("event-status-update", handleEventStatusUpdate);
    socket.on("contention-state-update", handleContentionStateUpdate);
    socket.on("contention-decision", handleDecision);
    socket.on("new-contention", handleNewContention);
    socket.on("presenting-team", handlePresentingTeam);

    return () => {
      socket.off("event-status-update", handleEventStatusUpdate);
      socket.off("contention-state-update", handleContentionStateUpdate);
      socket.off("contention-decision", handleDecision);
      socket.off("new-contention", handleNewContention);
    };
  }, [socket, psID, pageData?.allotted_ID]);

  useEffect(() => {
    if (!currentContentionState) {
      setTimeLeft("00:00");
      return;
    }

    const updateTimer = () => {
      let secondsRemaining = 0;

      if (
        currentContentionState.state === "Active" &&
        currentContentionState.timerEndTime
      ) {
        const now = Date.now();
        secondsRemaining = Math.max(
          0,
          Math.floor((currentContentionState.timerEndTime - now) / 1000)
        );
      } else if (currentContentionState.state === "Paused") {
        secondsRemaining = Math.floor(
          (currentContentionState.timeRemainingOnPause || 0) / 1000
        );
      } else {
        secondsRemaining = 0;
      }

      const minutes = Math.floor(secondsRemaining / 60);
      const seconds = secondsRemaining % 60;
      const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}`;

      setTimeLeft(formattedTime);
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [currentContentionState]);



  if (statusCode === 204) {
    toast.error("You are not authorized to access this page.");
    return <GlobalNotFound />;
  }

  // Loading state
  if (statusCode === null) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
        <div className="text-green-400 text-xl">Loading...</div>
      </div>
    );
  }

  // If statusCode is 200, show the contentions page
  if (statusCode === 200) {
    return (
      <ProtectedRoute>
        <div className="neon-container min-h-screen">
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
          <div className="relative z-10">
            <div className="spacer h-16"></div>
            {/* Title */}
            <div className="text-center py-16">
              <h1 className="neon-heading">CONTENTIONS</h1>
            </div>

            {/* Team Info Section */}
            <div className="px-8 mb-12">
              <div className="flex justify-between items-start mb-8">
                <div className="flex flex-col items-start gap-4">
                  <h2 className="text-3xl text-green-400 font-light gothic">
                    {pageData?.ps.name}
                  </h2>
                  <p className="text-lg text-green-300 font-light gothic source-code-pro">
                    Presenting Team: {presentingTeam}
                  </p>
                </div>
                <div className="source-code-pro text-green-400 font-semibold text-4xl flex items-center justify-center">
                  Time remaining : {timeLeft}
                </div>
                <div className="text-center space-y-3">
                  <span className="block bg-green-400 text-black px-6 py-2 rounded font-bold hover:bg-green-300 transition">
                    Your Team : {pageData?.allotted_ID}
                  </span>
                  <div className="border-2 border-green-400 rounded-full px-4 py-2 text-green-400 text-sm font-semibold">
                    Contention Count: {contentionCount}
                  </div>
                </div>
              </div>
            </div>
            {(currentContentionState?.state === "Inactive" ||
              currentContentionState?.state === "Paused" ||
              !eventStatus) && (
              <div className="w-full py-32 flex flex-col items-center justify-center text-center text-green-400">
                <h2 className="text-2xl font-bold mb-4">
                  {currentContentionState?.state === "Paused"
                    ? "Contention Paused"
                    : !eventStatus
                    ? "Event is Offline"
                    : "Contention Process Inactive"}
                </h2>
                <p className="text-green-300 max-w-md">
                  {currentContentionState?.state === "Paused"
                    ? "The timer is paused. Please wait for the admins to resume."
                    : "Please wait for the administrators to activate the session."}
                </p>
              </div>
            )}

            <>
              {/* Tabs */}
              <div className="px-8 mb-12 flex gap-3 overflow-x-auto pb-4">
                {["All", "InQueue", "Accepted", "Rejected"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      setSelectedTab(tab);
                    }}
                    className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition ${
                      selectedTab === tab
                        ? "bg-green-400 text-black"
                        : "border-2 border-green-400 text-green-400 hover:bg-green-400/10"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Contentions Grid */}
              <div className="px-8 pb-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Add Contention Card */}
                  {currentContentionState?.state === "Active" && (
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="border-2 border-dashed border-green-400 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 hover:bg-green-400/5 transition min-h-64"
                    >
                      <div className="w-12 h-12 border-2 border-green-400 rounded-lg flex items-center justify-center">
                        <span className="text-green-400 text-2xl">+</span>
                      </div>
                      <span className="text-green-400 font-semibold">
                        Add a contention
                      </span>
                    </button>
                  )}

                  {/* Contention Cards */}
                  {contentions
                    .filter(
                      (contention) =>
                        contention.status === selectedTab ||
                        selectedTab === "All"
                    )
                    .map((contention) => (
                      <ContentionCard
                        key={contention.contention_id}
                        contentionId={contention.contention_id}
                        subject={contention.subject}
                        description={contention.description}
                        status={contention.status}
                        presentedTo={contention.presented_to}
                        presentedAt={contention.presented_at}
                        onViewDetails={() =>
                          setSelectedId(contention.contention_id)
                        }
                      />
                    ))}
                </div>
              </div>
            </>
          </div>

          {pageData && (
            <AddContentionModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              ps_id={psID}
              pageData={pageData}
              contentionData={
                currentContentionState as unknown as ContentionStateUpdateData
              }
              setContentionCount={setContentionCount}
              setPageData={setPageData}
              timerEndTime={currentContentionState!.timerEndTime}
              presentingTeamId={currentContentionState!.presentingTeamId}
            />
          )}
          {selectedContention && (
            <ContentionModal
              isOpen={!!selectedId}
              onClose={() => setSelectedId(null)}
              subject={selectedContention.subject}
              description={selectedContention.description}
              status={selectedContention.status}
            />
          )}
        </div>
      </ProtectedRoute>
    );
  }

  // Fallback for any other status codes
  return <GlobalNotFound />;
}
