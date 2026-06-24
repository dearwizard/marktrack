"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";

export default function RegisterAdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
      return;
    }
    
    if (!loading && !user) {
      // Redirect directly to direct admin signup (no admin code needed)
      router.replace("/register/admin/direct");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-base text-zinc-600">Loading…</p>
      </div>
    );
  }

  return null;
}
