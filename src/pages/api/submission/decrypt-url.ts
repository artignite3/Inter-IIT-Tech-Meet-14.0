import type { NextApiRequest, NextApiResponse } from "next";
import crypto from "crypto";

const ENCRYPTION_KEY = process.env.UPLOAD_SESSION_KEY || "";

function decrypt(text: string): string {
  const parts = text.split(":");
  const iv = Buffer.from(parts.shift()!, "hex");
  const encryptedText = parts.join(":");
  const key = Buffer.from(ENCRYPTION_KEY.slice(0, 64), "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

interface DecryptResponse {
  success: boolean;
  url?: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<DecryptResponse>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  try {
    const { encryptedUrl } = req.body;

    if (!encryptedUrl) {
      return res.status(400).json({ success: false, error: "Missing encrypted URL" });
    }

    // Decrypt and validate
    const decrypted = decrypt(encryptedUrl);
    const sessionData = JSON.parse(decrypted);

    // Check expiry (2 hours)
    const sessionAge = Date.now() - sessionData.timestamp;
    if (sessionAge > 2 * 60 * 60 * 1000) {
      return res.status(401).json({ success: false, error: "Session expired" });
    }

    return res.status(200).json({
      success: true,
      url: sessionData.url,
    });
  } catch (error) {
    console.error("Decrypt error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to decrypt URL",
    });
  }
}
