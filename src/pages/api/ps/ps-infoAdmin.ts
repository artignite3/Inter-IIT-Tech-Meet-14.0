import { NextApiResponse } from "next";
import { PrismaClient, PSLevel } from "@prisma/client";
import { isAdmin, AuthenticatedRequest } from "@/lib/middleware/isAdmin";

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
      const ps = await prisma.problemSet.findUnique({
        where: {
          ps_id: psID,
        },
      });
      const contentions = await prisma.contention.findMany({
        where: {
          ps_id: psID,
        },
        include:{
            User:{
                select:{
                    username: true,
                }
            }
        }
      });
      const registeredTeams = await prisma.member.findMany({
        where: {
          ps_id: psID,
        },
        select: {
          alloted_number: true,
        },
        distinct: ["alloted_number"],
      });
      return res.status(200).json({
        message: "Admin access verified",
        psID: psID,
        ps: ps,
        teams: registeredTeams,
        contentions,
      });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  });
}
