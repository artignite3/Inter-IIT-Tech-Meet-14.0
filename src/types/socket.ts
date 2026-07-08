export interface JoinPsRoomData {
  psID: string;
  userId: string;
}

export interface EventStatusUpdateData {
  isLive: boolean;
  timestamp: number;
}

export interface ContentionStateUpdateData {
  state: "Active" | "Paused" | "Inactive";
  presentingTeamId: string | null;
  timerEndTime: number | null;
  timeRemainingOnPause: number;
  timestamp: number;
}

export interface ContentionState {
  state: "Inactive" | "Active" | "Paused";
  timerEndTime: string | null;
  presentingTeamId: string | null;
  presentingTeamName: string | null;
  timeRemainingOnPause: number;
}

export interface NewContentionData {
  contention_id: string;
  subject: string;
  description: string;
  status: "InQueue";
  user_id: string;
  presented_to: string;
  presented_at: string;
  User: {
    username: string;
  };
  timestamp: number;
}

export interface ContentionDecisionData {
  contention_id: string;
  status: "Accepted" | "Rejected";
  psID: string;
  contentionsLeft: number;
}

export interface ServerToClientEvents {
  "event-status-update": (data: EventStatusUpdateData) => void;
  "contention-state-update": (data: ContentionStateUpdateData) => void;
  "new-contention": (data: NewContentionData) => void;
  "contention-decision": (data: ContentionDecisionData) => void;
  "presenting-team": (data: string | null) => void;
  error: (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  "join-ps-room": (data: JoinPsRoomData) => void;
  "leave-ps-room": (data: JoinPsRoomData) => void;
}

declare global {
  var io: import("socket.io").Server<
    ClientToServerEvents, 
    ServerToClientEvents, 
    import("socket.io").DefaultEventsMap, 
    any 
  > | undefined;
}