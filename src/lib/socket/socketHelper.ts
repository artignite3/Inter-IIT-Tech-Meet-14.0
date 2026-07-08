import { Server } from "socket.io";
import { ServerToClientEvents, ClientToServerEvents, NewContentionData, ContentionDecisionData } from "@/types/socket";

export function getIO(): Server<ClientToServerEvents, ServerToClientEvents> | null {
  if (typeof global.io !== "undefined" && global.io) {
    return global.io;
  }
  console.warn("Socket.IO not initialized");
  return null;
}

export function broadcastEventStatus(psID: string, isLive: boolean): void {
  const io = getIO();
  if (!io) {
    console.error("Socket.IO not initialized");
    return;
  }

  io.to(`ps:${psID}`).emit("event-status-update", {
    isLive,
    timestamp: Date.now(),
  });

  //console.log(`Event status broadcasted to ps:${psID}: ${isLive ? "LIVE" : "OFFLINE"}`);
}

export function broadcastContentionState(
  psID: string,
  state: "Active" | "Paused" | "Inactive",
  presentingTeamId: string | null,
  timerEndTime: number | null,
  timeRemainingOnPause: number,
): void {
  //console.log("Broadcasting contention command received. Proceeding to broadcast...");
  //console.log(`psID: ${psID}, state: ${state}, presentingTeamId: ${presentingTeamId}, timerEndTime: ${timerEndTime}, timeRemainingOnPause: ${timeRemainingOnPause}`);
  const io = getIO();
  if (!io) {
    console.error("Socket.IO not initialized");
    return;
  }

  io.to(`ps:${psID}`).emit("contention-state-update", {
    state,
    presentingTeamId,
    timerEndTime,
    timeRemainingOnPause,
    timestamp: Date.now(),
  });

  //console.log(`Contention state broadcasted to ps:${psID}: ${state}`);
}

export function broadcastNewContention(psID: string, contention: any) {
  const io = getIO();
  if (!io) return;

  const payload: NewContentionData = {
    contention_id: contention.contention_id,
    subject: contention.subject,
    description: contention.description,
    status: "InQueue",
    user_id: contention.user_id,
    presented_to: contention.presented_to,
    presented_at: contention.presented_at,
    User: {
      username: contention.User?.username || "Unknown Team",
    },
    timestamp: Date.now(),
  };

  io.to(`ps:${psID}`).emit("new-contention", payload);
  //console.log(`New Contention broadcasted to ps:${psID}`);
}

export function broadcastContentionDecision(
  psID: string, 
  contention_id: string, 
  status: "Accepted" | "Rejected",
  contentionsLeft: number,
  userId: string,
) {
  const io = getIO();
  if (!io) return;

  const payload: ContentionDecisionData = {
    contention_id,
    status,
    psID,
    contentionsLeft,
  };

  io.to(`ps:${psID} user:${userId}`).emit("contention-decision", payload);
  //console.log(`Contention Decision (${status}) broadcasted to ps:${psID}`);
}

export function broadcastPresentingTeam(
  psID: string, 
  teamId: string | null, 
) {
  const io = getIO();
  if (!io) return;

  console.log(`Presenting Team broadcasted to ps:${psID}: ${teamId}`);
  io.to(`ps:${psID}`).emit("presenting-team", teamId);

}
