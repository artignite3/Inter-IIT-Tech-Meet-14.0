import { NextApiResponse } from "next";
import { PrismaClient, Prisma } from "@prisma/client";
import {
  isAuthenticated,
  AuthenticatedRequest,
} from "@/lib/middleware/isAuthenticated";
import { ContentionState } from "@/types/socket";
import { broadcastContentionState } from "@/lib/socket/socketHelper";

const prisma = new PrismaClient();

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
      const { psID } = req.body;
      const userID = req.user?.id as string;
      let ps = await prisma.problemSet.findUnique({
        where: {
          ps_id: psID,
        },
        include: {
          Members: {
            where: {
              user_id: userID,
            },
          },
        },
      });
      const MAX_NUMBER_OF_CONTENTIONS = ps?.MAX_CONTENTIONS || 0;

      if (!ps) {
        res.status(404).json({ error: "Problem Set not found" });
        return;
      }
      const state = ps.currentContentionState as unknown as ContentionState;

      if (
        state.state === "Active" &&
        state.timerEndTime &&
        new Date(state.timerEndTime) < new Date()
      ) {
        //console.log(`userVerify found expired timer for ${psID}. Fixing state.`);
        const newInactiveState: ContentionState = {
          ...state,
          state: "Inactive",
          timerEndTime: null,
          timeRemainingOnPause: 0,
        };

        ps = await prisma.problemSet.update({
          where: { ps_id: psID },
          data: {
            currentContentionState:
              newInactiveState as unknown as Prisma.InputJsonValue,
          },
          include: {
            Members: {
              where: { user_id: userID },
            },
          },
        });
      }

      const [contentions, contentionCount] = await Promise.all([
        prisma.contention.findMany({
          where: { ps_id: psID, user_id: userID },
        }),
        prisma.contention.count({
          where: {
            ps_id: psID,
            user_id: userID,
            status: { not: "Accepted" },
          },
        }),
      ]);
      const contentionsLeft = MAX_NUMBER_OF_CONTENTIONS - contentionCount;
      const allotted_ID = req.user?.username.slice(-2);
      if (ps.Members.length > 0) {
        res.status(200).json({
          registered: true,
          ps,
          allotted_ID,
          contentions,
          contentionsLeft,
          user_id: req.user?.id,
        });
        return;
      } else {
        res.status(204).end();
        return;
      }
    } catch (error) {
      console.error("Failed to fetch problem set:", error);
      res.status(500).json({ error: "Internal server error" });
      return;
    }
  });
}
