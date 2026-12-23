import { notFound } from "next/navigation";
import { AdminDemoClient } from "@/components/admin/AdminDemoClient";

export const dynamic = "force-dynamic";

export default function AdminDemoPage() {
  // Never expose the local admin demo in production when Supabase is configured
  if (
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PUBLIC_SUPABASE_URL
  ) {
    notFound();
  }

  return <AdminDemoClient />;
}
