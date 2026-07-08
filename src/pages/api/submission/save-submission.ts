import type { NextApiRequest, NextApiResponse } from "next";
import {
  isAuthenticated,
  AuthenticatedRequest,
} from "../../../lib/middleware/isAuthenticated";
import { prisma } from "../../../lib/prisma";
import nodemailer from "nodemailer";

interface SaveSubmissionResponse {
  success: boolean;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<SaveSubmissionResponse>
) {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, error: "Method not allowed" });
  }

  return isAuthenticated(req as AuthenticatedRequest, res, async () => {
    await saveSubmissionHandler(req as AuthenticatedRequest, res);
  });
}

async function saveSubmissionHandler(
  req: AuthenticatedRequest,
  res: NextApiResponse<SaveSubmissionResponse>
) {
  try {
    const { ps_id, psName, fileSize, fileName } = req.body;

    if (!ps_id) {
      return res
        .status(400)
        .json({ success: false, error: "Missing problem statement ID" });
    }

    const user_id = req.user?.id;
    const username = req.user?.username;
    const Alloted_Number = username?.slice(-2);
    if (!user_id) {
      return res
        .status(401)
        .json({ success: false, error: "User not authenticated" });
    }

    // Check if already submitted (double-check)
    const existingSubmission = await prisma.submission.findFirst({
      where: {
        user_id,
        ps_id,
      },
    });

    if (existingSubmission) {
      return res
        .status(400)
        .json({ success: false, error: "Already submitted" });
    }

    // Calculate IST time (UTC + 5:30) with milliseconds precision
    const now = new Date();
    const istTime = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
    const istTimeString = now.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    // Create submission record with IST time
    await prisma.submission.create({
      data: {
        user_id,
        ps_id,
        status: "submitted",
        submission_time: istTime,
      },
    });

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
  <p>This email confirms that Team <strong>ID ${Alloted_Number}</strong> has successfully submitted their end-term submission for <strong>${psName}</strong> Problem Statement. The submission details are as follows:</p>
  <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%;">
    <thead>
      <tr style="background-color: #f2f2f2;">
        <th>Submitted File Name</th>
        <th>Submission Time</th>
        <th>File Size</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${fileName}</td>
        <td>${istTimeString}</td>
        <td>${fileSize}</td>
      </tr>
    </tbody>
  </table>
  <br/>
  <p>
    Please note that this is an automated confirmation. Do not reply to this email.<br/><br/>
    Regards,<br>
    Organising Team<br>
    Inter IIT Tech Meet 14.0
  </p>
`;

      await transporter.sendMail({
        from: `"No Reply" <${process.env.EMAIL_SERVER_USER}>`,
        to: user.collegeEmail,
        subject: `Submission Successful for ${psName}`,
        html: emailHtml,
      });
    } catch (error) {
      console.error(
        "CRITICAL: Submission was successful, but failed to send email.",
        error
      );
    }

    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.error("Save submission error:", error);

    // Log detailed error info
    if (error instanceof Error) {
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
    }

    return res.status(500).json({
      success: false,
      error: "Failed to save submission",
    });
  }
}
