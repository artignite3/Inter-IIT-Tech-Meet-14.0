import { NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import {
  isAuthenticated,
  AuthenticatedRequest,
} from "@/lib/middleware/isAuthenticated";
import { broadcastNewContention } from "@/lib/socket/socketHelper";

const prisma = new PrismaClient();
interface ContentionState {
  state: "Inactive" | "Active" | "Paused";
  timerEndTime: string | null;
  presentingTeamId: string | null;
  presentingTeamName: string | null;
  timeRemainingOnPause: number;
}

export default async function handler(
  req: AuthenticatedRequest,
  res: NextApiResponse
) {
  await isAuthenticated(req, res, async () => {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }
    try {
      const { subject, description, ps_id, presentingTeamId, now } = req.body;
      const user_id = req.user?.id as string;
      const ps = await prisma.problemSet.findUnique({
        where: { ps_id },
      });

      if (!ps) {
        return res.status(404).json({ error: "Problem Set not found." });
      }

      const state = ps.currentContentionState as unknown as ContentionState;

      if (state.state !== "Active") {
        return res
          .status(403)
          .json({ error: "The contention process is not active." });
      }

      if (!state.timerEndTime || new Date(state.timerEndTime) < new Date()) {
        return res
          .status(403)
          .json({ error: "The time for contention has expired." });
      }

      const contentionCount = await prisma.contention.count({
        where: {
          ps_id,
          user_id,
          status: { not: "Accepted" },
        },
      });
      const MAX_NUMBER_OF_CONTENTIONS = ps.MAX_CONTENTIONS || 0;
      const contentionsLeft = MAX_NUMBER_OF_CONTENTIONS - contentionCount;
      if (contentionsLeft <= 0) {
        res.status(400).json({
          error:
            "You have reached the maximum number of contentions for this problem set.",
        });
        return;
      }
      let timeIST = new Date(now).toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
      timeIST = timeIST.replace("am", "AM").replace("pm", "PM");
      const contention = await prisma.contention.create({
        data: {
          subject,
          description,
          ps_id,
          user_id,
          presented_to: presentingTeamId,
          presented_at: timeIST,
        },
        include: {
          User: {
            select: { username: true },
          },
        },
      });
      broadcastNewContention(ps_id, contention);

      res.status(200).json(contention);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
}
