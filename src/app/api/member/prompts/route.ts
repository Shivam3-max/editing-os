import { readFile } from "node:fs/promises";
import path from "node:path";
import { paidMember } from "@/lib/server/auth";

export async function GET() {
  if (!(await paidMember())) return Response.json({ ok: false, error: "Members only" }, { status: 401 });
  const data = await readFile(path.join(process.cwd(), "private", "prompts.json"));
  return new Response(data, { headers: { "Content-Type": "application/json", "Cache-Control": "private, max-age=600" } });
}
