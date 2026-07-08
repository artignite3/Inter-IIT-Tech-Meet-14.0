import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = [
      "auth-token=",
      "Path=/",
      "HttpOnly",
      "Expires=Thu, 01 Jan 1970 00:00:00 GMT", // Expire the cookie immediately
      "SameSite=Strict",
      ...(isProduction ? ["Secure"] : []),
    ].join("; ");

    res.setHeader("Set-Cookie", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      success: false,
      error: "Logout failed",
    });
  }
}
