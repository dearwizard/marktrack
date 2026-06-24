"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";

export default function RoleSelectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-base text-zinc-600">Loading…</p>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-12">
      <div className="rounded-3xl border border-zinc-200 bg-white p-10 shadow-sm">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.28em] text-sky-600">Account access</p>
          <h1 className="mt-4 text-4xl font-semibold text-zinc-950 sm:text-5xl">
            Register your administrator account
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-zinc-600">
            Admins can register here to create and manage marketer accounts. If you are a marketer, your admin will provide you with login credentials.
          </p>
        </div>

        <Link
          href="/register/admin"
          className="group rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100 p-8 transition hover:border-emerald-400 hover:shadow-md inline-flex w-full"
        >
          <div className="flex-1">
            <div className="mb-4 inline-flex items-center justify-center rounded-full bg-emerald-600 p-4">
              <svg
                className="h-6 w-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-zinc-950">Administrator</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Create an admin account and manage marketer access from the dashboard.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm font-medium text-emerald-600 group-hover:text-emerald-700">
              Register as Admin
              <svg
                className="h-4 w-4 transition group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          </div>
        </Link>

        <p className="mt-8 text-center text-sm text-zinc-500">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-sky-600 hover:text-sky-700">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
