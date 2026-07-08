import { NextApiResponse } from "next";
import {
  isAuthenticated,
  AuthenticatedRequest,
} from "@/lib/middleware/isAuthenticated";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(
  req: AuthenticatedRequest,
  res: NextApiResponse
) {
  await isAuthenticated(req, res, async () => {
    if (req.method !== "GET") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    try {
      // Extract Alloted_Number from username (last 2 chars)
      const Alloted_Number = req.user?.username.slice(-2);
      
      if (!Alloted_Number) {
        return res.status(400).json({ error: "Invalid user credentials" });
      }

      // Get all problem sets where this team has registered members
      const problemSets = await prisma.problemSet.findMany({
        where: {
          Members: {
            some: {
              alloted_number: Alloted_Number,
            },
          },
        },
        select: {
          ps_id: true,
          name: true,
          level: true,
          domain: true,
          _count: {
            select: {
              Members: {
                where: {
                  alloted_number: Alloted_Number,
                },
              },
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });

      const formattedPS = problemSets.map((ps) => ({
        ps_id: ps.ps_id,
        name: ps.name,
        level: ps.level,
        memberCount: ps._count.Members,
        domain: ps.domain
      }));

      return res.status(200).json(formattedPS);
    } catch (error) {
      console.error("Error fetching problem statements:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });
}