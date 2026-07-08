import type { NextApiRequest, NextApiResponse } from "next";

export default async function pageClosed(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return res.status(410).json({
    success: false,
    code: "ROUTE_CLOSED",
    message: "This route is no longer accepting requests.",
  });
}
