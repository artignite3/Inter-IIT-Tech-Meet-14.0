"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { 
  ServerToClientEvents, 
  ClientToServerEvents,
  EventStatusUpdateData,
  ContentionStateUpdateData,
  ContentionDecisionData
} from "@/types/socket";

interface SocketContextType {
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null;
  isConnected: boolean;
  joinPsRoom: (psID: string, userId: string) => void;
  leavePsRoom: (psID: string, userId: string) => void;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  joinPsRoom: () => {},
  leavePsRoom: () => {},
});

export const useSocket = () => useContext(SocketContext);

interface SocketProviderProps {
  children: React.ReactNode;
}

export function SocketProvider({ children }: SocketProviderProps) {
  const [socket, setSocket] = useState<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    //console.log("Fetching socket route from: ", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000");
    //console.log("Connecting to socket server...");
    const socketInstance: Socket<ServerToClientEvents, ClientToServerEvents> = io(
      process.env.NEXT_PUBLIC_BASE_URL,
      {
        transports: ["websocket", "polling"],
      }
    );

    socketInstance.on("connect", () => {
      //console.log("Socket connected:", socketInstance.id);
      setIsConnected(true);
    });

    socketInstance.on("disconnect", () => {
      //console.log("Socket disconnected");
      setIsConnected(false);
    });

    socketInstance.on("error", (error: { message: string }) => {
      console.error("Socket error:", error);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const joinPsRoom = (psID: string, userId: string): void => {
    if (socket && psID) {
      socket.emit("join-ps-room", { psID, userId });
    }
  };

  const leavePsRoom = (psID: string, userId: string): void => {
    if (socket && psID) {
      socket.emit("leave-ps-room", { psID, userId });
    }
  };

  return (
    <SocketContext.Provider value={{ socket, isConnected, joinPsRoom, leavePsRoom }}>
      {children}
    </SocketContext.Provider>
  );
}