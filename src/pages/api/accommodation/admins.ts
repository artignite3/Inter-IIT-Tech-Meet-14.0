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
      // Extract Alloted_Number from username
      const Alloted_Number = req.user?.username.slice(-2);
      
      if (!Alloted_Number) {
        return res.status(400).json({ error: "Invalid user credentials" });
      }

      // Build where clause based on filters
      const whereClause: any = {
        Alloted_Number: Alloted_Number,
      };

      // Fetch all admins for the given Alloted_Number
      const admins = await prisma.registration.findMany({
        where: whereClause,
        orderBy: [
          { designation: "asc" },
          { firstName: "asc" },
        ],
        select: {
            id: true,
            firstName: true,
            lastName: true,
            designation: true,
            collegeEmail: true,
            phoneNumber: true,
            age: true,
            discordUser: true,
            discordId: true,
            tshirtSize: true,
            foodPreference: true,
            Alloted_Number: true,
            photoBase64: false,
            idCardBase64: false,
        }
      });

      // Convert to array
      const result = Object.values(admins);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Error fetching members:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });
}