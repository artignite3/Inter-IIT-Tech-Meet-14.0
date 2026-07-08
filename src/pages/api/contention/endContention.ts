import { NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { isAdmin, AuthenticatedRequest } from "@/lib/middleware/isAdmin";
import {broadcastContentionState, broadcastPresentingTeam} from "@/lib/socket/socketHelper";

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
        const { psID } = req.body;
        const ps = await prisma.problemSet.update({
            where: {
                ps_id: psID,
            },
            data: {
                currentContentionState: {
                    state: "Inactive",
                    timerEndTime: null,
                    timeRemainingOnPause: 0,
                    presentingTeamId: null,
                    presentingTeamName: null,
                },
            },
        });
        broadcastContentionState(psID, "Inactive", null, null, 0);
        broadcastPresentingTeam(psID, null);
        return res.status(200).json({ message: "Contention ended successfully.", ps: ps });
    } catch (error) {
        console.error("Error ending contention:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
  });
}