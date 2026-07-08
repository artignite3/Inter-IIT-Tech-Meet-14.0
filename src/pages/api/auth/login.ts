import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import {isAdminUsername} from "@/lib/admin-utils";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not set in environment variables");
    return res.status(500).json({ error: "Server configuration error" });
  }

  try {
    const userAgent = req.headers["user-agent"] || "Unknown";
    const ipHeader = req.headers["x-forwarded-for"];
    const clientIP =
      typeof ipHeader === "string"
        ? ipHeader.split(",")[0].trim()
        : req.socket.remoteAddress || "Unknown";

    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: "Username and password are required",
      });
    }

    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({
        error: "Invalid input format",
      });
    }

    if (username.length > 50 || password.length > 200) {
      return res.status(400).json({
        error: "Input too long",
      });
    }

    if (!prisma) {
      console.error("Prisma client is not initialized");
      return res.status(500).json({ error: "Database connection error" });
    }

    const user = await prisma.user.findUnique({
      where: { username: username.trim() },
    });

    const dummyHash =
      "$argon2id$v=19$m=65536,t=3,p=4$ZHVtbXlzaWx0$dummyhashvalue1234567890abcdef";
    const passwordToVerify = user ? user.password : dummyHash;

    const isValidPassword = await argon2.verify(passwordToVerify, password);

    if (user && isValidPassword) {
      await prisma.user.update({
        where: { user_id: user.user_id },
        data: { last_login_at: new Date() },
      });
      const role = isAdminUsername(username) ? "admin" : "user";
      const token = jwt.sign(
        {
          id: user.user_id,
          username: user.username,
          role,
          iat: Math.floor(Date.now() / 1000),
        },
        process.env.JWT_SECRET,
        {
          issuer: "inter-iit-tech-14",
          audience: "inter-iit-tech-14-users",
        }
      );

      const isProduction = process.env.NODE_ENV === "production";
      const cookieOptions = [
        `auth-token=${token}`,
        "Path=/",
        "HttpOnly",
        "SameSite=Strict",
        ...(isProduction ? ["Secure"] : []),
      ].join("; ");

      res.setHeader("Set-Cookie", cookieOptions);

      try {
        await prisma.loginAudit.create({
          data: {
            user_id: user.user_id,
            success: true,
            ip_address: clientIP,
            user_agent: userAgent,
          },
        });
      } catch (auditError) {
        console.error("Failed to log login audit:", auditError);
      }

      return res.status(200).json({
        success: true,
        message: "Login successful",
        id: user.user_id,
        username: user.username,
      });
    } else {
      // Add artificial delay to prevent timing attacks
      await new Promise((resolve) => setTimeout(resolve, 1000));

      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }
  } catch (error) {
    console.error("Login error details:", error);

    return res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
}
