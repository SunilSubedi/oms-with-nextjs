// pages/api/test-session.ts
import { auth } from "@/lib/auth";

export default async function handler(req, res) {
  const session = await auth(); // ✅ triggers session callback
  console.log("Session callback result:", session); // terminal log
  res.status(200).json(session);
}
