import type { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";

export interface AuthenticatedRequest extends NextApiRequest {
  user?: {
    id: string;
    username: string;
    role: string;
  };
}

export async function isAdmin(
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
      role: string;
    };

    req.user = decoded;
    if(decoded.role !== "admin") return res.status(401).json({ error: "Unauthorized" });
    await next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
