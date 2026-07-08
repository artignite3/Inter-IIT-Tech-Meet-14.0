import crypto from "crypto";

const SECRET = process.env.ADMIN_USER_SECRET!; 

export function isAdminUsername(username: string) {
  if (!SECRET) throw new Error("ADMIN_USER_SECRET is missing in environment!");
  const [base, tag] = username.split("#");
  if (!base || !tag) return false;

  const expected = crypto
    .createHmac("sha256", SECRET)
    .update(base)
    .digest("hex")
    .slice(0, 6);

  return tag === expected;
}
