import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { AdminCard } from "@/components/ui/admin/primitives";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F3F3F4] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-md bg-black px-4 py-2 text-[#F7E6D6]">
            <span className="font-heading text-sm font-bold tracking-[0.18em]">
              THE LYCK CO.
            </span>
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold text-black">
            Admin Portal
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Authorized administrators only.
          </p>
        </div>

        <AdminCard className="p-6 sm:p-8">
          <Suspense fallback={<div className="h-48 animate-pulse rounded bg-neutral-100" />}>
            <LoginForm isConfigured={configured} />
          </Suspense>
        </AdminCard>

        <div className="text-center text-xs text-neutral-500">
          <Link href="/" className="hover:text-[#460C27] hover:underline">
            Return to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
