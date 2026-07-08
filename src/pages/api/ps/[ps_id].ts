import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { ps_id } = req.query;

  if (!ps_id || typeof ps_id !== "string") {
    return res.status(400).json({ error: "Problem Set ID is required." });
  }

  try {
    const problemSetWithMembers = await prisma.problemSet.findUnique({
      where: {
        ps_id: ps_id,
      },
    });

    if (!problemSetWithMembers) {
      return res.status(404).json({ error: "Problem Set not found" });
    }

    return res.status(200).json(problemSetWithMembers);
  } catch (error) {
    console.error("Failed to fetch problem set:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
