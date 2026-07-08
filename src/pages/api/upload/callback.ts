import type { NextApiRequest, NextApiResponse } from "next";

export default async function callback(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method Not Allowed" });

  try {
    const { blob, tokenPayload } = req.body;

    // console.log("Upload Callback Fired");
    // console.log("Blob:", blob);
    // console.log("Payload:", tokenPayload);

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Callback failed" });
  }
}
