import type { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not set in environment variables");
    return res.status(500).json({ error: "Server configuration error" });
  }

  if (req.method === "GET") {
    const token = req.cookies["auth-token"];

    if (!token) {
      return res.status(401).json({ authenticated: false });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return res.status(200).json({
        authenticated: true,
        user: decoded,
      });
    } catch (error) {
      return res.status(401).json({ authenticated: false, error });
    }
  }

  if (req.method === "POST") {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ authenticated: false });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return res.status(200).json({
        authenticated: true,
        user: decoded,
      });
    } catch (error) {
      return res.status(401).json({ authenticated: false, error });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
