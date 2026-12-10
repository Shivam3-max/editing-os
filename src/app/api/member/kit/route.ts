import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { paidMember } from "@/lib/server/auth";

export async function GET(req: Request) {
  if (!(await paidMember())) return Response.redirect(new URL("/login?next=/dashboard", req.url), 303);
  const file = path.join(process.cwd(), "private", "RelyTask-Editing-OS-Kit.zip");
  const s = await stat(file);
  const stream = Readable.toWeb(createReadStream(file)) as ReadableStream;
  return new Response(stream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Length": String(s.size),
      "Content-Disposition": 'attachment; filename="RelyTask-Editing-OS-Kit.zip"',
      "Cache-Control": "private, no-store",
    },
  });
}
