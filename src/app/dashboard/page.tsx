import type { Metadata } from "next";
import DashApp from "@/components/dash/App";

export const metadata: Metadata = { title: "Dashboard — RelyTask Editing OS", robots: { index: false } };

export default function Dashboard() {
  return <DashApp />;
}
