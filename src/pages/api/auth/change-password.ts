import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import argon2 from "argon2";
import pageClosed from "@/lib/middleware/pageClosed";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (process.env.ROUTE_CLOSED === "true") {
    return pageClosed(req, res);
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { assignedPassword, newPassword, confirmPassword, username } =
      req.body;

    if (!assignedPassword || !newPassword || !confirmPassword || !username) {
      return res.status(400).json({
        error: "All fields are required",
      });
    }

    if (
      typeof assignedPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string" ||
      typeof username !== "string"
    ) {
      return res.status(400).json({
        error: "Invalid input format",
      });
    }

    if (
      assignedPassword.length > 50 ||
      newPassword.length > 200 ||
      confirmPassword.length > 200 ||
      username.length > 50
    ) {
      return res.status(400).json({
        error: "Input too long",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        error: "New password must be at least 8 characters long",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        error: "Passwords do not match",
      });
    }

    // Adding artificial delay for timing attack prevention
    const startTime = Date.now();
    const minResponseTime = 1000; // 1 second minimum response time

    const user = await prisma.user.findUnique({
      where: {
        username: username.trim(),
      },
      select: {
        user_id: true,
        assigned_password: true,
      },
    });

    if (!user) {
      // Ensuring minimum response time
      const elapsed = Date.now() - startTime;
      if (elapsed < minResponseTime) {
        await new Promise((resolve) =>
          setTimeout(resolve, minResponseTime - elapsed)
        );
      }

      return res.status(401).json({
        error: "Invalid username or assigned password",
      });
    }

    if (!user.assigned_password) {
      // Ensuring minimum response time
      const elapsed = Date.now() - startTime;
      if (elapsed < minResponseTime) {
        await new Promise((resolve) =>
          setTimeout(resolve, minResponseTime - elapsed)
        );
      }
      return res.status(400).json({
        error: "Assigned password has already been used",
      });
    }

    // Check if assigned password matches but it is hashed in DB
    if (!(await argon2.verify(user.assigned_password, assignedPassword))) {
      // Ensuring minimum response time
      const elapsed = Date.now() - startTime;
      if (elapsed < minResponseTime) {
        await new Promise((resolve) =>
          setTimeout(resolve, minResponseTime - elapsed)
        );
      }
      return res.status(401).json({
        error: "Invalid username or assigned password",
      });
    }

    const hashedNewPassword = await argon2.hash(newPassword, {
      type: argon2.argon2id,
      memoryCost: 65536, // 64 MB
      parallelism: 1,
      timeCost: 3,
    });

    // Update user's password and clear assigned password (one-time change)
    await prisma.user.update({
      where: { user_id: user.user_id },
      data: {
        password: hashedNewPassword,
        assigned_password: null, // user can only change once
      },
    });

    // Ensure minimum response time for successful operations too
    const elapsed = Date.now() - startTime;
    if (elapsed < minResponseTime) {
      await new Promise((resolve) =>
        setTimeout(resolve, minResponseTime - elapsed)
      );
    }

    return res.status(200).json({
      success: true,
      message: "Reset successful. Redirecting to login page...",
      username,
    });
  } catch (error) {
    // Provide more specific error information in development
    if (process.env.NODE_ENV === "development") {
      // console.error("Error details:", {
      //   name: error instanceof Error ? error.name : "Unknown",
      //   message: error instanceof Error ? error.message : "Unknown error",
      //   stack: error instanceof Error ? error.stack : "No stack trace",
      // });
    }

    // Check for specific error types
    if (error instanceof Error) {
      if (error.message.includes("Prisma")) {
        return res.status(500).json({
          success: false,
          error: "Database connection error. Please try again later.",
        });
      }

      if (error.message.includes("argon2")) {
        return res.status(500).json({
          success: false,
          error: "Password processing error. Please try again later.",
        });
      }
    }

    return res.status(500).json({
      success: false,
      error: "Internal server error. Please try again later.",
    });
  }
}
