import { NextApiResponse } from "next";
import { PrismaClient, PSLevel } from "@prisma/client";
import { isAdmin, AuthenticatedRequest } from "@/lib/middleware/isAdmin";

const prisma = new PrismaClient();

export default async function handler(
  req: AuthenticatedRequest,
  res: NextApiResponse
) {
    await isAdmin(req, res, async () => {
    if (req.method !== "GET") {
      return res.status(405).json({ error: "Method not allowed" });
    }
    try {
      const ps = await prisma.problemSet.findMany({
        where:{
            level: {
                in: ["HIGH_PREP", "LOW_PREP", "MID_PREP", "NO_PREP"],
            }
        }
      });
      return res.status(200).json(ps);
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  });
};