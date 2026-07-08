import { NextApiResponse } from "next";
import {
  isAuthenticated,
  AuthenticatedRequest,
} from "@/lib/middleware/isAuthenticated";
import { PrismaClient, Gender, TshirtSize, FoodPref } from "@prisma/client";

const prisma = new PrismaClient();

interface AccommodationInput {
  id: string;
  gender: Gender;
  needsAccommodation: boolean;
}

interface PersonData {
  // Common identifiers
  id?: string;

  // Names
  firstName?: string;
  lastName?: string;

  // Contact
  phoneNumber?: string;
  collegeEmail?: string;

  // Age (Registration has Int?, Member has String)
  age?: number | string | null;

  // Discord fields (different names)
  discordUser?: string | null;       // Registration
  discordUserName?: string | null;   // Member
  discordId?: string | null;

  // Clothing & Food
  tshirtSize?: TshirtSize | null;
  foodPreference?: FoodPref | null;

  // Allotment (different names)
  Alloted_Number?: string | null;    // Registration
  alloted_number?: string | null;    // Member
  // Accommodation fields
  gender?: Gender | null;
  needsAccommodation?: boolean | null;

  // Extra flexibility just in case
  [key: string]: any;
}


export default async function handler(
  req: AuthenticatedRequest,
  res: NextApiResponse
) {
  await isAuthenticated(req, res, async () => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    try {
      const { data } = req.body as { data: AccommodationInput[] };

      // Validation
      if (!Array.isArray(data) || data.length === 0) {
        return res.status(400).json({
          error: "Data is required and cannot be empty",
        });
      }

      const Alloted_Number = req.user?.username.slice(-2);
      if (!Alloted_Number) {
        return res.status(400).json({ error: "Invalid user credentials" });
      }

      // Check existing submission
      const existingSubmission = await prisma.accommodation.findFirst({
        where: { Alloted_Number },
        select: { id: true },
      });

      if (existingSubmission) {
        return res.status(400).json({
          success: false,
          error: "Accommodation form already submitted. You cannot resubmit.",
        });
      }

      // Validate input data
      for (const acc of data) {
        if (!acc.id || !acc.gender) {
          return res.status(400).json({
            error: `Missing required fields for ${acc.id || "unknown"}`,
          });
        }
        if (!Object.values(Gender).includes(acc.gender)) {
          return res.status(400).json({
            error: `Invalid gender value: ${acc.gender}`,
          });
        }
      }

      // **CRITICAL OPTIMIZATION: Batch fetch all people at once**
      const allIds = data.map(acc => acc.id);
      
      const [admins, members] = await Promise.all([
        prisma.registration.findMany({
          where: { 
            id: { in: allIds },
            Alloted_Number 
          },
        }),
        prisma.member.findMany({
          where: { 
            id: { in: allIds },
            alloted_number: Alloted_Number 
          },
        })
      ]);

      // Create lookup maps
      const adminMap = new Map(admins.map(a => [a.id, a]));
      const memberMap = new Map(members.map(m => [m.id, m]));

      // Map to track unique people by collegeEmail
      const uniqueAccommodations = new Map<string, any>();

      // Process all data
      for (const acc of data) {
        const admin = adminMap.get(acc.id);
        const member = memberMap.get(acc.id);

        if (!admin && !member) {
          return res.status(404).json({
            error: `Person with id ${acc.id} not found or doesn't belong to your team`,
          });
        }

        const person: PersonData = admin || member!;
        const collegeEmail = person.collegeEmail;

        // Skip if already processed (same email)
        if (uniqueAccommodations.has(collegeEmail!)) {
          continue;
        }

        // Build accommodation record
        const accommodationData = {
          firstName: person.firstName,
          lastName: person.lastName,
          phoneNumber: person.phoneNumber,
          collegeEmail: person.collegeEmail,
          age: typeof person.age === "string" ? parseInt(person.age) : person.age,
          discordUser: person.discordUser ? person.discordUser : person.discordUserName,
          discordId: person.discordId,
          tshirtSize: person.tshirtSize as TshirtSize,
          foodPreference: person.foodPreference as FoodPref,
          Alloted_Number,
          gender: acc.gender,
          needsAccommodation: acc.needsAccommodation,
        };

        uniqueAccommodations.set(collegeEmail!, accommodationData);
      }

      // **Batch insert all records at once**
      const accommodationsArray = Array.from(uniqueAccommodations.values());
      
      const result = await prisma.accommodation.createMany({
        data: accommodationsArray,
        skipDuplicates: true, // Extra safety
      });

      return res.status(200).json({
        success: true,
        message: "Accommodation data saved successfully",
        count: result.count,
      });
    } catch (error) {
      console.error("Error saving accommodation:", error);
      return res.status(500).json({ 
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });
}