import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3000");
const app = next({ dev });
const handler = app.getRequestHandler();

let io: Server;

app.prepare().then(() => {
  const httpServer = createServer(handler);

  io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    //console.log("New client connected:", socket.id);

    socket.on("join-ps-room", (data: { psID: string, userId: string }) => {
      const { psID, userId } = data;
      
      if (!psID) {
        socket.emit("error", { message: "psID is required" });
        return;
      }
      
      socket.join(`ps:${psID}`); 
      socket.join(`ps:${psID} user:${userId}`);
      socket.data.psID = psID;    
      //console.log(`Client ${socket.id} joined room ps:${psID}`);
    });

    socket.on("leave-ps-room", (data: { psID: string, userId: string }) => {
      const { psID, userId } = data;
      if (psID) {
        socket.leave(`ps:${psID}`);
        socket.join(`ps:${psID} user:${userId}`);
        //console.log(`Client ${socket.id} left room ps:${psID}`);
      }
    });

    socket.on("disconnect", () => {
      //console.log("Client disconnected:", socket.id);
    });
  });

  (global as any).io = io;

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      //console.log(`> Ready on http://${hostname}:${port}`);
      //console.log(`> Socket.IO server running`);
    });
});
// @ts-ignore