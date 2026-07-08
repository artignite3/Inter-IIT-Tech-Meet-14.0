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
        const { psID, presentingTeamId } = req.body;
        
        const currentPs = await prisma.problemSet.findUnique({
            where: {
                ps_id: psID,
            },
        });

        if (!currentPs) {
            return res.status(404).json({ error: "Problem set not found" });
        }

        const currentState = currentPs.currentContentionState as {
            state?: string;
            timerEndTime?: number | null;
            presentingTeamId?: string | null;
            presentingTeamName?: string | null;
            timeRemainingOnPause?: number;
        };
        
        const ps = await prisma.problemSet.update({
            where: {
                ps_id: psID,
            },
            data: {
                currentContentionState: {
                    state: "Active",
                    timeRemainingOnPause: 0,
                    timerEndTime: Date.now() + (currentState.timeRemainingOnPause || 0), 
                    presentingTeamId: presentingTeamId,
                    presentingTeamName: null,
                },
            },
        });
        broadcastContentionState(
            psID,
            "Active",
            presentingTeamId,
            Date.now() + (currentState.timeRemainingOnPause || 0),
            0,
        );
        return res.status(200).json({ message: "Contention resumed successfully.", ps: ps }); 
    } catch (error) {
        console.error("Error resuming contention:", error); 
        return res.status(500).json({ error: "Internal server error" });
    }
  });
}