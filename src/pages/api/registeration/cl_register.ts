import { NextApiRequest, NextApiResponse } from "next";
import multer from "multer";
import {
  PrismaClient,
  TshirtSize,
  FoodPref,
  Designation,
} from "@prisma/client";
import {
  isAuthenticated,
  AuthenticatedRequest,
} from "@/lib/middleware/isAuthenticated";

import pageClosed from "@/lib/middleware/pageClosed";

const prisma = new PrismaClient();

export const config = {
  api: {
    bodyParser: false,
  },
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

function runMiddleware(req: NextApiRequest, res: NextApiResponse, fn: any) {
  return new Promise<void>((resolve, reject) => {
    fn(req, res, (result: any) => {
      if (result instanceof Error) return reject(result);
      return resolve(result);
    });
  });
}

function bufferToBase64(buffer: Buffer): string {
  return buffer.toString("base64");
}

export default async function handler(
  req: AuthenticatedRequest,
  res: NextApiResponse
) {
  if (process.env.ROUTE_CLOSED === "true") {
    return pageClosed(req, res);
  }

  await isAuthenticated(req, res, async () => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    try {
      await runMiddleware(
        req,
        res,
        upload.fields([
          { name: "photo", maxCount: 4 },
          { name: "idCard", maxCount: 4 },
        ])
      );

      const body = req.body as any;
      const files = (req as any).files as {
        photo?: Express.Multer.File[];
        idCard?: Express.Multer.File[];
      };

      // Parse admins data - expecting an array of admin objects
      let adminsData;
      try {
        adminsData = JSON.parse(body.adminsData || "[]");
      } catch (error) {
        return res.status(400).json({ error: "Invalid admins data format" });
      }

      // Validate admins data
      if (
        !Array.isArray(adminsData) ||
        adminsData.length === 0 ||
        adminsData.length > 4
      ) {
        return res
          .status(400)
          .json({ error: "Please provide 1-4 admin registrations" });
      }

      // Validate each admin's required fields
      for (let i = 0; i < adminsData.length; i++) {
        const admin = adminsData[i];
        if (
          !admin.firstName ||
          !admin.lastName ||
          !admin.phoneNumber ||
          !admin.collegeEmail ||
          !admin.discordUser ||
          !admin.discordId ||
          !admin.tshirtSize ||
          !admin.foodPreference ||
          !admin.designation
        ) {
          return res.status(400).json({
            error: `Missing required fields for admin ${
              i + 1
            }. All fields including T-shirt size, food preference, and designation are required.`,
          });
        }

        // Validate tshirtSize enum
        const validTshirtSizes = Object.values(TshirtSize);
        if (!validTshirtSizes.includes(admin.tshirtSize as TshirtSize)) {
          return res.status(400).json({
            error: `Invalid T-shirt size for admin ${
              i + 1
            }. Must be one of: ${validTshirtSizes.join(", ")}`,
          });
        }

        // Validate foodPreference enum
        const validFoodPrefs = Object.values(FoodPref);
        if (!validFoodPrefs.includes(admin.foodPreference as FoodPref)) {
          return res.status(400).json({
            error: `Invalid food preference for admin ${
              i + 1
            }. Must be one of: ${validFoodPrefs.join(", ")}`,
          });
        }

        // Validate designation enum
        const validDesignations = Object.values(Designation);
        if (!validDesignations.includes(admin.designation as Designation)) {
          return res.status(400).json({
            error: `Invalid designation for admin ${
              i + 1
            }. Must be one of: ${validDesignations.join(", ")}`,
          });
        }
      }

      // Validate files count matches admins count
      if (
        !files.photo ||
        !files.idCard ||
        files.photo.length !== adminsData.length ||
        files.idCard.length !== adminsData.length
      ) {
        return res.status(400).json({
          error: `Please provide photo and ID card for each admin (${adminsData.length} files each required)`,
        });
      }

      // finding users username which consists Alloted_Number last 2 chars
      const Alloted_Number = req.user?.username.slice(-2);
      if (!Alloted_Number) {
        return res.status(400).json({ error: "Invalid user credentials" });
      }

      // check if Alloted_Number exists in the DB - if it exists, they cannot register
      const iitExists = await prisma.registration.findFirst({
        where: { Alloted_Number },
        select: { id: true },
      });
      if (iitExists) {
        return res.status(409).json({ error: "You have already registered." });
      }

      // Process all admin registrations
      const registrations = [];

      for (let i = 0; i < adminsData.length; i++) {
        const admin = adminsData[i];
        const {
          firstName,
          lastName,
          phoneNumber,
          collegeEmail,
          age,
          discordUser,
          discordId,
          tshirtSize,
          foodPreference,
          designation,
        } = admin;

        // Convert files to base64
        const photoBase64 = bufferToBase64(files.photo[i].buffer);
        const idCardBase64 = bufferToBase64(files.idCard[i].buffer);

        registrations.push({
          firstName,
          lastName,
          phoneNumber,
          collegeEmail,
          age: age ? parseInt(age, 10) : null,
          Alloted_Number,
          discordUser,
          discordId,
          tshirtSize: tshirtSize as TshirtSize,
          foodPreference: foodPreference as FoodPref,
          designation: designation as Designation,
          photoBase64,
          idCardBase64,
        });
      }

      // Create all registrations in a transaction
      const createdRegistrations = await prisma.$transaction(
        registrations.map((registration) =>
          prisma.registration.create({ data: registration })
        )
      );

      return res.status(201).json({
        message: "Registration successful",
        registrationsCount: createdRegistrations.length,
        registrationIds: createdRegistrations.map((reg) => reg.id),
        createdBy: req.user?.username || "unknown",
      });
    } catch (err: any) {
      console.error("Error during registration:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  });
}
