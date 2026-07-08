import { NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { isAdmin, AuthenticatedRequest } from "@/lib/middleware/isAdmin";
import { broadcastPresentingTeam } from "@/lib/socket/socketHelper";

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
      const { psID, teamId } = req.body;

      if (!psID) {
        return res.status(400).json({ error: "psID is required" });
      }

      const ps = await prisma.problemSet.findUnique({
        where: {
          ps_id: psID,
        },
      });

      if (!ps) {
        return res.status(404).json({ error: "Problem set not found" });
      }

      broadcastPresentingTeam(psID, teamId);

      return res.status(200).json({ 
        success: true, 
        message: "Presenting team updated successfully" 
      });
    } catch (error) {
      console.error("Error updating presenting team:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });
}