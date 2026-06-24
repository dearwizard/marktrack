"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import MarketerDashboard from "@/components/MarketerDashboard";
import AdminDashboard from "@/components/AdminDashboard";

export default function DashboardPage() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090b16]">
        <p className="text-base text-slate-300">Loading your dashboard…</p>
      </div>
    );
  }

  if (isAdmin) {
    return <AdminDashboard />;
  }

  return <MarketerDashboard />;
}
