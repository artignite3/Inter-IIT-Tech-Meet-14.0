import { NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { isAdmin, AuthenticatedRequest } from "@/lib/middleware/isAdmin";
import {broadcastContentionState} from "@/lib/socket/socketHelper";
const prisma = new PrismaClient();

export default async function handler(
  req: AuthenticatedRequest,
  res: NextApiResponse
) {
  await isAdmin(req, res, async () => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }
    try {
        const { psID, presentingTeamId, durationMinutes } = req.body;
        const ps = await prisma.problemSet.update({
            where: {
                ps_id: psID,
            },
            data: {
                currentContentionState: {
                    state: "Active",
                    timerEndTime: Date.now() + durationMinutes * 60 * 1000,
                    timeRemainingOnPause: 0,
                    presentingTeamId,
                    presentingTeamName: null,
                },
            },
        });
        broadcastContentionState(
            psID,
            "Active",
            presentingTeamId,
            Date.now() + durationMinutes * 60 * 1000,
            0
        );
        return res.status(200).json({ message: "Contention started successfully.", ps: ps });
    } catch (error) {
        console.error("Error starting contention:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
  });
}