import { NextApiResponse } from "next";
import { PrismaClient} from "@prisma/client";
import { isAdmin, AuthenticatedRequest } from "@/lib/middleware/isAdmin";
import { broadcastEventStatus } from "@/lib/socket/socketHelper";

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
        const {psID, makeLive} = req.body;
        const ps = await prisma.problemSet.update({
            where: {
                ps_id: psID,
            },
            data: {
                isLive: makeLive,
                currentContentionState: { state: "Inactive", timerEndTime: null, timeRemainingOnPause: 0, presentingTeamName: null, presentingTeamId: null },
            },
        });
        broadcastEventStatus(psID, makeLive);
        return res.status(200).json({
            message: `Problem Set ${makeLive ? "made live" : "taken offline"} successfully.`,
            ps: ps,
        });    
    } catch (error) {
        return res.status(500).json({ error: "Internal server error" });
    }
  });
}
