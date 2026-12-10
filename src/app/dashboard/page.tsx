import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashApp from "@/components/dash/App";
import { currentMember, isAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Dashboard — RelyTask Editing OS", robots: { index: false } };
// Reads the login cookie on every request, so it must render per request.
export const instant = false;

export default async function Dashboard() {
  const m = await currentMember();
  if (!m) redirect("/login?next=/dashboard");
  if (m.status !== "paid") redirect("/buy");
  return <DashApp member={{ name: m.name, phone: m.phone, admin: isAdmin(m) }} />;
}
