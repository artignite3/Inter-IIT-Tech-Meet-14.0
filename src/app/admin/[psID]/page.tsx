"use client";

import type React from "react";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Eye, Check, X, Clock } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useSocket } from "@/contexts/SocketContext";
import {
  EventStatusUpdateData,
  ContentionStateUpdateData,
  NewContentionData,
  ContentionDecisionData,
} from "@/types/socket";
import { useAuth } from "@/contexts/AuthContext";

interface QueueItem {
  contention_id: string;
  presented_to: string;
  User: {
    username: string;
  };
  subject: string;
  description: string;
  status: "InQueue" | "Accepted" | "Rejected";
}

// Button Component
function Button({
  children,
  onClick,
  disabled = false,
  variant = "primary",
  size = "md",
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "destructive" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const baseStyles =
    "font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-base",
  };

  const variantStyles = {
    primary: "bg-emerald-600 hover:bg-emerald-700 text-white",
    destructive: "bg-red-600 hover:bg-red-700 text-white",
    outline:
      "border border-slate-600 bg-transparent text-slate-300 hover:bg-slate-800",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

// Card Component
function Card({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`rounded-lg border border-slate-700 bg-slate-900/50 ${className}`}
    >
      {children}
    </div>
  );
}

function CardHeader({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`border-b border-slate-700 px-6 py-4 ${className}`}>
      {children}
    </div>
  );
}

function CardTitle({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3 className={`text-lg font-bold text-white ${className}`}>{children}</h3>
  );
}

function CardContent({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`px-6 py-6 ${className}`}>{children}</div>;
}

interface Team {
  alloted_number: string;
}

export default function AdminControlPanel() {
  const { socket, isConnected, joinPsRoom } = useSocket();
  const [eventStatus, setEventStatus] = useState<boolean>(false);
  const [contentionState, setContentionState] = useState<
    "Inactive" | "Active" | "Paused"
  >("Inactive");
  const [selectedTeam, setSelectedTeam] = useState<string>("");
  const [timeMinutes, setTimeMinutes] = useState<number>(3);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [history, setHistory] = useState<QueueItem[]>([]);
  const [selectedContention, setSelectedContention] = useState<
    QueueItem | QueueItem | null
  >(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const params = useParams();
  const psID = params?.psID as string;
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [psData, setPsData] = useState<any>(null);
  const [TEAMS, setTEAMS] = useState<Team[]>([]);
  const [timerEndTime, setTimerEndTime] = useState<number | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (isConnected && psID && socket) {
      joinPsRoom(psID, user!.id);
    }
  }, [isConnected, psID, socket, joinPsRoom]);

  useEffect(() => {
    if (!socket) return;

    const handleEventStatusUpdate = (data: EventStatusUpdateData) => {
      setEventStatus(data.isLive);
      //console.log("Event status updated via socket:", data.isLive);
    };

    const handleContentionStateUpdate = (data: ContentionStateUpdateData) => {
      setContentionState(data.state);
      //console.log("Contention state updated via socket:", data.state);
      if (data.state === "Active" && data.timerEndTime) {
        setTimerEndTime(data.timerEndTime);
        setSelectedTeam(data.presentingTeamId || "");
      } else if (data.state === "Paused") {
        setTimeLeft(Math.floor(data.timeRemainingOnPause / 1000));
        setSelectedTeam(data.presentingTeamId || "");
      } else {
        setTimeLeft(0);
        setSelectedTeam("");
      }
    };

    const handleNewContention = (data: NewContentionData) => {
      //console.log("New Contention Received:", data);

      setQueue((prev) => {
        if (prev.find((c) => c.contention_id === data.contention_id))
          return prev;
        return [data, ...prev];
      });

      toast.info(`New contention from ${data.User.username}`);
    };

    const handleDecision = (data: ContentionDecisionData) => {
      //console.log("Admin - Decision Sync:", data);

      setQueue((prevQueue) => {
        const item = prevQueue.find(
          (q) => q.contention_id === data.contention_id
        );

        if (item) {
          const updatedItem = { ...item, status: data.status };
          setHistory((prevHistory) => [updatedItem, ...prevHistory]);
          return prevQueue.filter(
            (q) => q.contention_id !== data.contention_id
          );
        }
        return prevQueue;
      });
    };

    socket.on("event-status-update", handleEventStatusUpdate);
    socket.on("contention-state-update", handleContentionStateUpdate);
    socket.on("new-contention", handleNewContention);
    socket.on("contention-decision", handleDecision);

    return () => {
      socket.off("event-status-update", handleEventStatusUpdate);
      socket.off("contention-state-update", handleContentionStateUpdate);
      socket.off("new-contention", handleNewContention);
      socket.off("contention-decision", handleDecision);
    };
  }, [socket]);

  useEffect(() => {
    if (!psID) {
      toast.error("Bad request");
      return;
    }

    const fetchData = async () => {
      const response = await axios.post("/api/ps/ps-infoAdmin", { psID });
      setStatusCode(response.status);
      if (response.status === 200) {
        const data = response.data;
        const psInfo = data.ps;
        //console.log(data);
        setPsData(psInfo);
        setEventStatus(psInfo.isLive);
        setTEAMS(data.teams);
        const contentionHistory = data.contentions.filter(
          (contention: QueueItem) => {
            return contention.status != "InQueue";
          }
        );
        setHistory(contentionHistory);
        const contentionQueue = data.contentions.filter(
          (contention: QueueItem) => {
            return contention.status === "InQueue";
          }
        );
        setQueue(contentionQueue);

        const contentionState = psInfo.currentContentionState as {
          state: string;
          timerEndTime: number | null;
          presentingTeamId: string | null;
          timeRemainingOnPause: number;
        };

        if (
          contentionState.state === "Active" &&
          contentionState.timerEndTime
        ) {
          setContentionState("Active");
          setSelectedTeam(contentionState.presentingTeamId || "");

          setTimerEndTime(contentionState.timerEndTime);

          const remainingSeconds = Math.max(
            0,
            Math.floor((contentionState.timerEndTime - Date.now()) / 1000)
          );
          setTimeLeft(remainingSeconds);
        } else if (contentionState.state === "Paused") {
          setContentionState("Paused");
          setSelectedTeam(contentionState.presentingTeamId || "");

          const adjustedEnd = Date.now() + contentionState.timeRemainingOnPause;
          setTimerEndTime(adjustedEnd);

          setTimeLeft(Math.floor(contentionState.timeRemainingOnPause / 1000));
        } else {
          setContentionState("Inactive");
          setTimerEndTime(null);
          setTimeLeft(0);
        }

        //console.log("Fetched PS Data:", data);
      } else {
        toast.error("Server error");
      }
    };

    fetchData().catch((error) => {
      console.error("Error fetching data:", error);
      toast.error("Failed to fetch data");
    });
  }, [psID]);

  useEffect(() => {
    if (contentionState !== "Active" || !timerEndTime) return;

    const updateTimer = () => {
      const now = Date.now();
      const remaining = Math.max(0, Math.floor((timerEndTime - now) / 1000));

      setTimeLeft(remaining);

      if (remaining === 0) {
        handleEndAndReset();
        toast.warning("Time limit reached. Contention paused.");
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [contentionState, timerEndTime]);

  const handleStartContention = async () => {
    try {
      if (!selectedTeam) {
        toast.error("Please select a team");
        return;
      }
      setTimeLeft(timeMinutes * 60);
      const response = await axios.post("/api/contention/startContention", {
        psID,
        presentingTeamId: selectedTeam,
        durationMinutes: timeMinutes,
      });
      if (response.status === 200) {
        setContentionState("Active");
        toast.success("Contention started successfully");
      }
    } catch (error) {
      console.error("Error starting contention:", error);
      toast.error("Failed to start contention");
    }
  };

  const handlePauseContention = async () => {
    try {
      const response = await axios.post("/api/contention/pauseContention", {
        psID,
        presentingTeamId: selectedTeam,
      });
      if (response.status === 200) {
        setContentionState("Paused");
        toast.success("Contention Paused");
      }
    } catch (error) {
      console.error("Error pausing contention:", error);
      toast.error("Failed to pause contention");
    }
  };

  const handleResumeContention = async () => {
    try {
      const response = await axios.post("/api/contention/resumeContention", {
        psID,
        presentingTeamId: selectedTeam,
      });
      if (response.status === 200) {
        setContentionState("Active");
        toast.success("Contention resumed");
      }
    } catch (error) {
      console.error("Error resuming contention:", error);
      toast.error("Failed to resume contention");
    }
  };

  const handleEndAndReset = async () => {
    try {
      const response = await axios.post("/api/contention/endContention", {
        psID,
      });
      if (response.status === 200) {
        setContentionState("Inactive");
        setTimeLeft(0);
        toast.success("Contention ended");
      }
    } catch (error) {
      console.error("Error ending contention:", error);
      toast.error("Failed to end contention");
    }
  };

  const handleEventToggle = async () => {
    const newStatus = !eventStatus;
    setEventStatus(newStatus);

    const action = await axios.post("/api/contention/toggleEventStatus", {
      psID,
      makeLive: newStatus,
    });

    if (!newStatus) {
      setContentionState("Inactive");
      setTimeLeft(0);
    }
  };

  const handleAccept = async (id: string) => {
    const item = queue.find((q) => q.contention_id === id);
    //console.log(id);
    const action = await axios.post("/api/contention/acceptContention", {
      id,
      psID,
    });

    if (action.status === 200 && item) {
      setHistory([{ ...item, status: "Accepted" }, ...history]);
      setQueue(queue.filter((q) => q.contention_id !== id));
      toast.success("Contention accepted successfully.");
    } else {
      toast.error("Failed to accept contention on server.");
    }
  };

  const handleReject = async (id: string) => {
    const item = queue.find((q) => q.contention_id === id);
    //console.log(id);
    const action = await axios.post("/api/contention/rejectContention", {
      id,
      psID,
    });

    if (action.status === 200 && item) {
      setHistory([{ ...item, status: "Rejected" }, ...history]);
      setQueue(queue.filter((q) => q.contention_id !== id));
      toast.success("Contention rejected successfully.");
    } else {
      toast.error("Failed to reject contention on server.");
    }
  };

  const presentingTeamChange = async (teamID: string | null) => {
    console.log("Presenting Team Updated:", teamID);
    try {
      await axios.post("/api/contention/updatePresentingTeam", {
        psID,
        teamId: teamID,
      });
    } catch (error) {
      console.error("Error broadcasting presenting team:", error);
      toast.error("Failed to update presenting team");
    }
  };

  const handleViewDetails = (item: QueueItem | QueueItem) => {
    setSelectedContention(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedContention(null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  if (statusCode === null) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
        <div className="text-green-400 text-xl">Loading...</div>
      </div>
    );
  }

  if (statusCode == 401) {
    toast.error("Unauthorized access");
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
        <div className="text-red-400 text-xl">Unauthorized access</div>
      </div>
    );
  }

  if (statusCode == 200) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-950 to-slate-800 px-20">
        {/* Fixed Master Control Bar */}
        <div className="h-22 w-full"></div>
        <header className="z-50 border border-slate-700 bg-slate-900/95 backdrop-blur supports-[backdrop-filter]:bg-slate-900/60 rounded-lg">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              {/* Event Name */}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Event Name
                </p>
                <h1
                  className={`truncate font-bold ${
                    psData
                      ? "text-white text-xl"
                      : "italic text-slate-400 text-lg"
                  }`}
                >
                  {psData ? psData.name : "Loading..."}
                </h1>
              </div>

              {/* Overall Status Badge */}
              <div className="flex flex-col items-center gap-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Overall Status
                </p>
                <div
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-semibold ${
                    eventStatus
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  <div
                    className={`h-2 w-2 rounded-full ${
                      eventStatus ? "bg-emerald-400" : "bg-red-400"
                    }`}
                  />
                  {eventStatus ? "LIVE" : "OFFLINE"}
                </div>
              </div>

              {/* Toggle Event Button */}
              <Button
                onClick={handleEventToggle}
                size="lg"
                variant={eventStatus ? "destructive" : "primary"}
              >
                {eventStatus ? (
                  <>
                    <X className="h-4 w-4" />
                    End Event
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Start Event
                  </>
                )}
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="px-6 py-6">
          {/* Contention Process Control Card */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Contention Process Control</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Status Display Block */}
              <div className="mb-8 grid gap-6 md:grid-cols-3">
                {/* Contention Status */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                    Contention Status
                  </p>
                  <div
                    className={`rounded-lg px-4 py-3 text-center font-bold uppercase tracking-widest ${
                      contentionState === "Inactive"
                        ? "bg-slate-700 text-slate-300"
                        : contentionState === "Active"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-amber-500/20 text-amber-400"
                    }`}
                  >
                    {contentionState === "Inactive"
                      ? "Inactive"
                      : contentionState === "Active"
                      ? "Active"
                      : "Paused"}
                  </div>
                </div>

                {/* Presenting Team */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                    Presenting Team
                  </p>
                  <div className="rounded-lg bg-slate-800 px-4 py-3 text-center font-semibold text-white">
                    {selectedTeam || "No team selected"}
                  </div>
                </div>

                {/* Timer */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                    Timer
                  </p>
                  <div className="rounded-lg bg-slate-950 px-4 py-3 text-center font-mono text-3xl font-bold tracking-widest text-cyan-400">
                    {formatTime(timeLeft)}
                  </div>
                </div>
              </div>

              {/* Action Control Block - Dynamic States */}
              {contentionState === "Inactive" && (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    {/* Select Team */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-300">
                        Select a Team presenting
                      </label>
                      <select
                        value={selectedTeam}
                        onChange={(e) => {
                          setSelectedTeam(e.target.value);
                          presentingTeamChange(e.target.value);
                        }}
                        disabled={!eventStatus}
                        className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-700"
                      >
                        <option value="" disabled>
                          Select a team
                        </option>
                        {TEAMS.map((team, index) => (
                          <option key={index} value={team.alloted_number}>
                            {team.alloted_number}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Set Time */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-300">
                        Set Time (minutes)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={timeMinutes}
                        onChange={(e) =>
                          setTimeMinutes(Number.parseInt(e.target.value) || 1)
                        }
                        disabled={!eventStatus}
                        className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-700"
                      />
                    </div>
                  </div>

                  {/* Start Button */}
                  <Button
                    onClick={handleStartContention}
                    disabled={!eventStatus}
                    variant="primary"
                    className="w-full py-6 text-base"
                  >
                    <Play className="h-5 w-5" />
                    Start Contention Process
                  </Button>
                </div>
              )}

              {contentionState === "Active" && (
                <Button
                  onClick={handlePauseContention}
                  disabled={!eventStatus}
                  variant="destructive"
                  className="w-full py-6 text-base"
                >
                  <Pause className="h-5 w-5" />
                  Pause / Emergency Stop
                </Button>
              )}

              {contentionState === "Paused" && (
                <div className="grid gap-3 md:grid-cols-2">
                  <Button
                    onClick={handleResumeContention}
                    disabled={!eventStatus}
                    variant="primary"
                    className="py-6 text-base"
                  >
                    <Play className="h-5 w-5" />
                    Resume Contention
                  </Button>
                  <Button
                    onClick={handleEndAndReset}
                    disabled={!eventStatus}
                    variant="outline"
                    className="py-6 text-base bg-transparent"
                  >
                    <RotateCcw className="h-5 w-5" />
                    End & Reset for Next
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contention Judging Area - Two Column Layout */}
          <div className="grid gap-8 lg:grid-cols-2">
            {/* IN QUEUE */}
            <div>
              <h2 className="mb-4 text-lg font-bold text-white">In Queue</h2>
              <div className="space-y-3">
                {queue.length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center text-slate-400">
                      No items in queue
                    </CardContent>
                  </Card>
                ) : (
                  queue.map((item) => (
                    <Card
                      key={item.contention_id}
                      className={!eventStatus ? "opacity-50" : ""}
                    >
                      <CardContent className="p-4">
                        <div className="mb-3 space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Raising Team
                          </p>
                          <p className="font-semibold text-white">
                            {item.User.username.slice(-2)}
                          </p>
                        </div>
                        <div className="mb-3 space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Raised on
                          </p>
                          <p className="font-semibold text-white">
                            {item.presented_to}
                          </p>
                        </div>
                        <div className="mb-4 space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Subject
                          </p>
                          <p className="text-slate-300">{item.subject}</p>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          {/* View Details */}
                          <Button
                            onClick={() => handleViewDetails(item)}
                            disabled={!eventStatus}
                            variant="outline"
                            size="sm"
                          >
                            <Eye className="h-4 w-4" />
                            View Details
                          </Button>
                          {/* Accept */}
                          <Button
                            onClick={() => handleAccept(item.contention_id)}
                            disabled={!eventStatus}
                            variant="primary"
                            size="sm"
                          >
                            <Check className="h-4 w-4" />
                            Accept
                          </Button>
                          {/* Reject */}
                          <Button
                            onClick={() => handleReject(item.contention_id)}
                            disabled={!eventStatus}
                            variant="destructive"
                            size="sm"
                          >
                            <X className="h-4 w-4" />
                            Reject
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {/* JUDGED HISTORY */}
            <div>
              <h2 className="mb-4 text-lg font-bold text-white">
                Judged History
              </h2>
              <div className="space-y-3">
                {history.length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center text-slate-400">
                      No judged items yet
                    </CardContent>
                  </Card>
                ) : (
                  history.map((item) => (
                    <Card
                      key={item.contention_id}
                      onClick={() => handleViewDetails(item)}
                      className={`transition-colors ${
                        !eventStatus
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer hover:bg-slate-800"
                      }`}
                    >
                      <CardContent className="p-4">
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                              Raising Team
                            </p>
                            <p className="font-semibold text-white">
                              {item.User.username.slice(-2)}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                              Raised on
                            </p>
                            <p className="font-semibold text-white">
                              {item.presented_to}
                            </p>
                          </div>
                          <div
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${
                              item.status === "Accepted"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : "bg-red-500/20 text-red-400"
                            }`}
                          >
                            {item.status === "Accepted" ? (
                              <>
                                <Check className="h-3 w-3" />
                                Accepted
                              </>
                            ) : (
                              <>
                                <X className="h-3 w-3" />
                                Rejected
                              </>
                            )}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Subject
                          </p>
                          <p className="text-slate-300">{item.subject}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal for Contention Details */}
        {isModalOpen && selectedContention && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <Card className="w-full max-w-3xl">
              <CardHeader>
                <CardTitle>Contention Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Raising Team
                  </p>
                  <p className="font-semibold text-white">
                    {selectedContention.User.username.slice(-2)}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Subject
                  </p>
                  <p className="font-semibold text-white">
                    {selectedContention.subject}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Description
                  </p>
                  <p className="leading-relaxed text-slate-300">
                    {selectedContention.description}
                  </p>
                </div>

                {/* Show status badge if from history */}
                {"status" in selectedContention && (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Status
                    </p>
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold uppercase tracking-wider ${
                        selectedContention.status === "Accepted"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : selectedContention.status === "Rejected"
                          ? "bg-red-500/20 text-red-400"
                          : "bg-amber-500/20 text-amber-400"
                      }`}
                    >
                      {selectedContention.status === "Accepted" ? (
                        <>
                          <Check className="h-4 w-4" />
                          Accepted
                        </>
                      ) : selectedContention.status === "Rejected" ? (
                        <>
                          <X className="h-4 w-4" />
                          Rejected
                        </>
                      ) : (
                        <>
                          <Clock className="h-4 w-4" />
                          In Queue
                        </>
                      )}
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleCloseModal}
                  variant="primary"
                  className="w-full"
                >
                  Close
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  }
}
