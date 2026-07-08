import { NextApiResponse } from "next";
import {
  isAuthenticated,
  AuthenticatedRequest,
} from "@/lib/middleware/isAuthenticated";
import { PrismaClient, PSLevel } from "@prisma/client";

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
      const psLevel = req.query.level as PSLevel;
      const ps = await prisma.problemSet.findMany({
        where: {
          level: psLevel,
        },
        include: {
          Members: {
            where: {
              user_id: req.user?.id as string,
            },
            select: {
              id: true,
            },
          },
        },
      });

      let formattedPS = ps.map((psItem) => ({
        ...psItem,
        isRegistered: psItem.Members.length > 0,
      }));
      const closed_registration = process.env.CLOSED_PS
        ? process.env.CLOSED_PS.split(",").map((name) => name.trim())
        : [];

      formattedPS = formattedPS.filter(
        (psItem) => !closed_registration.includes(psItem.name)
      );

      return res.status(200).json(formattedPS);
    } catch (error) {
      console.error("Error fetching PS by level:", error);
      return res.status(500).json({ error: "Server error" });
    }
  });
}
