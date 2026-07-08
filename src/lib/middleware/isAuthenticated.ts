import type { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";

export interface AuthenticatedRequest extends NextApiRequest {
  user?: {
    id: string;
    username: string;
  };
}

export async function isAuthenticated(
  req: AuthenticatedRequest,
  res: NextApiResponse,
  next: () => Promise<void> | void
) {
  try {
    const token =
      req.cookies["auth-token"] || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not set");
      return res.status(500).json({ error: "Server configuration error" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET) as {
      id: string;
      username: string;
    };

    req.user = decoded;
    await next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
