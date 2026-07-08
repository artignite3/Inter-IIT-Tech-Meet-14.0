import { NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { isAdmin, AuthenticatedRequest } from "@/lib/middleware/isAdmin";
import { broadcastContentionDecision } from "@/lib/socket/socketHelper";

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
      const { id, psID } = req.body;
      const [ps, contention] = await Promise.all([
        prisma.problemSet.findUnique({
          where: { ps_id: psID },
        }),
        prisma.contention.update({
          where: {
            contention_id: id,
          },
          data: {
            status: "Accepted",
          },
        }),
      ]);
      const targetUserId = contention.user_id;
      const MAX_NUMBER_OF_CONTENTIONS = ps?.MAX_CONTENTIONS || 0;
      const contentionCount = await prisma.contention.count({
        where: {
          ps_id: psID,
          user_id: targetUserId,
          status: { not: "Accepted" },
        },
      });
      const contentionsLeft = MAX_NUMBER_OF_CONTENTIONS - contentionCount;
      console.log("Contentions left after acceptance:", contentionsLeft);
      broadcastContentionDecision(
        contention.ps_id,
        id,
        "Accepted",
        contentionsLeft,
        targetUserId
      );
      return res
        .status(200)
        .json({
          message: "Contention accepted successfully.",
          contention: contention,
        });
    } catch (error) {
      console.error("Error accepting contention:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });
}
