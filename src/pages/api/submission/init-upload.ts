import { google } from "googleapis";
import type { NextApiRequest, NextApiResponse } from "next";
import {
  isAuthenticated,
  AuthenticatedRequest,
} from "../../../lib/middleware/isAuthenticated";
import { prisma } from "../../../lib/prisma";
import crypto from "crypto";

const ENCRYPTION_KEY = process.env.UPLOAD_SESSION_KEY || crypto.randomBytes(32).toString('hex');
const ENCRYPTION_IV_LENGTH = 16;

function encrypt(text: string): string {
  const iv = crypto.randomBytes(ENCRYPTION_IV_LENGTH);
  const key = Buffer.from(ENCRYPTION_KEY.slice(0, 64), 'hex');
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}


interface InitUploadResponse {
  success: boolean;
  uploadUrl?: string; // Direct Google Drive URL for client upload
  ps_id?: string;
  fileName?: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<InitUploadResponse>
) {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, error: "Method not allowed" });
  }

  return isAuthenticated(req as AuthenticatedRequest, res, async () => {
    await initUploadHandler(req as AuthenticatedRequest, res);
  });
}

async function initUploadHandler(
  req: AuthenticatedRequest,
  res: NextApiResponse<InitUploadResponse>
) {
  try {
    const { category, problem, fileSize, mimeType } = req.body;

    if (!category || !problem || !fileSize) {
      return res
        .status(400)
        .json({ success: false, error: "Missing required fields" });
    }

    // Validate file size (100GB max)
    const MAX_FILE_SIZE = 100 * 1024 * 1024 * 1024; // 100GB
    if (fileSize > MAX_FILE_SIZE) {
      return res
        .status(400)
        .json({ success: false, error: "File size exceeds 100GB limit" });
    }

    const username = req.user?.username;
    if (!username) {
      return res
        .status(401)
        .json({ success: false, error: "User not authenticated" });
    }
    const user_id = req.user?.id;
    const alloted_number = username.slice(-2);

    // hardcoded ps_id based on problem name
    let ps_id: string;
    
    if (problem === "ISRO Geospatial") {
      ps_id = "17be79f1-353e-44de-ab64-cc07190012cf";
    } else if (problem === "ISRO VLSI") {
      ps_id = "9b74780b-76ec-4441-bba8-65ee328d1ed6";
    } else {
      // Fetch ps_id from database for other problems
      const problemSet = await prisma.$queryRaw<Array<{ ps_id: string }>>`
        SELECT ps_id 
        FROM "ProblemSet" 
        WHERE name = ${problem}
        LIMIT 1
      `;

      if (!problemSet || problemSet.length === 0) {
        return res
          .status(404)
          .json({ success: false, error: "Problem statement not found" });
      }

      ps_id = problemSet[0].ps_id;
    }

    const existingSubmission = await prisma.submission.findFirst({
      where: {
        user_id,
        ps_id,
      },
      select: {
        submission_id: true,
      },
    });

    if (existingSubmission) {
      return res
        .status(400)
        .json({ success: false, error: "Already submitted" });
    }

    // Setup Google OAuth
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    });

    const { credentials } = await oauth2Client.refreshAccessToken();
    const accessToken = credentials.access_token;

    if (!accessToken) {
      return res
        .status(500)
        .json({ success: false, error: "Failed to initialize upload" });
    }

    // filename
    const timestamp = new Date(Date.now() + 5.5*3600000).toISOString().replace(/[:.]/g, "-").replace("Z", "");
    const fileName = `AN:${alloted_number}_${category}_${problem}_${timestamp}.zip`;

    // upload session with Google Drive
    const metadata = {
      name: fileName,
      parents: [process.env.GOOGLE_DRIVE_FOLDER_ID],
      mimeType: mimeType || "application/zip",
    };

    // Get the origin from the request (for CORS)
    const origin = req.headers.origin || req.headers.referer?.split('/').slice(0, 3).join('/') || 'http://localhost:3000';

    const initResponse = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          "X-Upload-Content-Type": mimeType || "application/zip",
          "X-Upload-Content-Length": fileSize.toString(),
          "Origin": origin, // Cors wale error ke liye
        },
        body: JSON.stringify(metadata),
      }
    );

    if (!initResponse.ok) {
      return res
        .status(500)
        .json({ success: false, error: "Failed to initialize upload" });
    }

    const uploadUrl = initResponse.headers.get("Location");
    if (!uploadUrl) {
      return res
        .status(500)
        .json({ success: false, error: "No upload session created" });
    }

    // Encrypt the upload URL to hide it from users
    const sessionData = JSON.stringify({
      url: uploadUrl,
      user_id,
      ps_id,
      timestamp: Date.now(),
    });
    const uploadSessionId = encrypt(sessionData);

    return res.status(200).json({
      success: true,
      uploadUrl: uploadSessionId, // Send encrypted URL to client
      ps_id,
      fileName,
    });
  } catch (error) {
    console.error("Init upload error:", error);
    //comment
    // error logging
    if (error instanceof Error) {
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
    }
    
    return res.status(500).json({
      success: false,
      error: "Failed to initialize upload",
    });
  }
}
