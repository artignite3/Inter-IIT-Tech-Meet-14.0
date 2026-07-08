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
      const { level, ps_name } = req.query;

      // Extract Alloted_Number from username
      const Alloted_Number = req.user?.username.slice(-2);
      
      if (!Alloted_Number) {
        return res.status(400).json({ error: "Invalid user credentials" });
      }

      // Build where clause based on filters
      const whereClause: any = {
        alloted_number: Alloted_Number,
      };

      // If specific PS name selected
      if (ps_name && ps_name !== "All") {
        whereClause.ps_name = ps_name;
      }

      // If specific level selected
      if (level && level !== "All") {
        whereClause.ProblemSet = {
          level: level,
        };
      }

      // Fetch all members for this team with filters
      const members = await prisma.member.findMany({
        where: whereClause,
        include: {
          ProblemSet: {
            select: {
              ps_id: true,
              name: true,
              level: true,
              domain: true,
            },
          },
        },
        orderBy: [
          { ps_name: "asc" },
          { firstName: "asc" },
        ],
      });

      // Group members by problem statement
      const grouped = members.reduce((acc: any, member) => {
        const psId = member.ProblemSet.ps_id;
        
        if (!acc[psId]) {
          acc[psId] = {
            ps: {
              ps_id: member.ProblemSet.ps_id,
              name: member.ProblemSet.name,
              level: member.ProblemSet.level,
              domain: member.ProblemSet.domain,
              memberCount: 0,
            },
            members: [],
          };
        }

        acc[psId].members.push({
          id: member.id,
          firstName: member.firstName,
          lastName: member.lastName,
          collegeEmail: member.collegeEmail,
        });

        acc[psId].ps.memberCount++;

        return acc;
      }, {});

      // Convert to array
      const result = Object.values(grouped);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Error fetching members:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });
}