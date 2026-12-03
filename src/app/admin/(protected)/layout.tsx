import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth/require-admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Portal | The LYCK Co.",
  robots: { index: false, follow: false },
};

async function ProtectedAdminContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const admin = await requireAdminPage("dashboard:view");
  return <AdminShell profile={admin.profile}>{children}</AdminShell>;
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3F3F4] text-sm text-neutral-600">
          Verifying administrator session...
        </div>
      }
    >
      <ProtectedAdminContainer>{children}</ProtectedAdminContainer>
    </Suspense>
  );
}
