import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient, TshirtSize, FoodPref, PSLevel } from "@prisma/client";
import {
  isAuthenticated,
  AuthenticatedRequest,
} from "@/lib/middleware/isAuthenticated";
import nodemailer from "nodemailer";

const prisma = new PrismaClient();
const closed_registration = process.env.CLOSED_PS
  ? process.env.CLOSED_PS.split(",").map((name) => name.trim())
  : [];

export default async function handler(
  req: AuthenticatedRequest,
  res: NextApiResponse
) {
  await isAuthenticated(req, res, async () => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }
    try {
      const body = req.body as any;

      const psName = req.body.name;
      const psId = req.body.ps_id;
      if (closed_registration.includes(psName)) {
        return res.status(403).json({
          error: "Registrations for this Problem Statement are closed.",
        });
      }

      const membersData = body.membersData || [];
      const psData = await prisma.problemSet.findUnique({
        where: { ps_id: psId },
        select: { members: true },
      });

      if (!psData) {
        return res.status(404).json({ error: "Problem Set not found." });
      }

      const maxMembers: number = psData.members ?? 8;

      if (
        !Array.isArray(membersData) ||
        membersData.length === 0 ||
        membersData.length > maxMembers
      ) {
        return res
          .status(400)
          .json({ error: `Please provide 1-${maxMembers} member registrations` });
      }

      for (let i = 0; i < membersData.length; i++) {
        const member = membersData[i];
        if (
          !member.firstName ||
          !member.lastName ||
          !member.phoneNumber ||
          !member.collegeEmail ||
          !member.discordId ||
          !member.tshirtSize ||
          !member.foodPreference ||
          !member.discordUserName ||
          !member.age ||
          !member.photoUrl ||
          !member.idCardUrl
        ) {
          return res.status(400).json({
            error: `Missing required fields for member ${
              i + 1
            }. All fields including T-shirt size and food preference are required.`,
          });
        }

        // Validate tshirtSize enum
        const validTshirtSizes = Object.values(TshirtSize);
        if (!validTshirtSizes.includes(member.tshirtSize as TshirtSize)) {
          return res.status(400).json({
            error: `Invalid T-shirt size for member ${
              i + 1
            }. Must be one of: ${validTshirtSizes.join(", ")}`,
          });
        }

        // Validate foodPreference enum
        const validFoodPrefs = Object.values(FoodPref);
        if (!validFoodPrefs.includes(member.foodPreference as FoodPref)) {
          return res.status(400).json({
            error: `Invalid food preference for member ${
              i + 1
            }. Must be one of: ${validFoodPrefs.join(", ")}`,
          });
        }
      }

      // finding users username which consists Alloted_Number last 2 chars
      const Alloted_Number = req.user?.username.slice(-2);
      if (!Alloted_Number) {
        return res.status(400).json({ error: "Invalid user credentials" });
      }

      // check if Alloted_Number exists in the DB - if it exists, they cannot register
      const iitExists = await prisma.member.findFirst({
        where: { alloted_number: Alloted_Number, ps_id: psId },
        select: { id: true },
      });
      if (iitExists) {
        return res.status(409).json({ error: "You have already registered." });
      }

      // Process all member registrations
      const registrations = [];
      for (let i = 0; i < membersData.length; i++) {
        const member = membersData[i];
        const {
          firstName,
          lastName,
          phoneNumber,
          collegeEmail,
          discordId,
          tshirtSize,
          foodPreference,
          discordUserName,
          age,
          photoUrl,
          idCardUrl,
        } = member;

        registrations.push({
          ps_id: psId,
          ps_name: psName,
          user_id: req.user?.id as string,
          firstName,
          lastName,
          phoneNumber,
          collegeEmail,
          discordUserName,
          age,
          alloted_number: Alloted_Number,
          discordId,
          tshirtSize: tshirtSize as TshirtSize,
          foodPreference: foodPreference as FoodPref,
          photoUrl,
          idCardUrl,
        });
      }

      // Create all registrations in a transaction
      const createdRegistrations = await prisma.$transaction(
        registrations.map((registration) =>
          prisma.member.create({ data: registration })
        )
      );

      try {
        const user = await prisma.registration.findFirst({
          where: { Alloted_Number, designation: "CL" },
          select: { collegeEmail: true },
        });

        if (!user || !user.collegeEmail) {
          throw new Error("Could not find CL email to send notification.");
        }

        const transporter = nodemailer.createTransport({
          host: process.env.EMAIL_SERVER_HOST,
          port: Number(process.env.EMAIL_SERVER_PORT),
          secure: true,
          auth: {
            user: process.env.EMAIL_SERVER_USER,
            pass: process.env.EMAIL_SERVER_PASSWORD,
          },
        });

        const emailHtml = `
          <p>Dear Contingent Leader,</p>
          <p>This email confirms that you've successfully registered <strong>${
            createdRegistrations.length
          }</strong> member(s) of <strong>Team ID ${Alloted_Number}</strong> for <strong>${psName}</strong> Problem Statement. Their details are below:</p>
          <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%;">
            <thead>
              <tr style="background-color: #f2f2f2;">
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Discord ID</th>
              </tr>
            </thead>
            <tbody>
              ${membersData
                .map(
                  (member) => `
                <tr>
                  <td>${member.firstName} ${member.lastName}</td>
                  <td>${member.collegeEmail}</td>
                  <td>${member.phoneNumber}</td>
                  <td>${member.discordId}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
          <br/>
          <p>
            Regards,<br>
            Organising Team<br>
            Inter IIT Tech Meet 14.0
          </p>
        `;

        await transporter.sendMail({
          from: `"No Reply" <${process.env.EMAIL_SERVER_USER}>`,
          to: user.collegeEmail,
          subject: `Registration Successful for ${psName}`,
          html: emailHtml,
        });
      } catch (error) {
        console.error(
          "CRITICAL: Registration was successful, but failed to send email.",
          error
        );
      }

      return res.status(201).json({
        message: "Registration successful",
        registrationsCount: createdRegistrations.length,
        registrationIds: createdRegistrations.map((reg) => reg.id),
        createdBy: req.user?.username || "unknown",
      });
    } catch (error) {
      console.error("Error during registration:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });
}
