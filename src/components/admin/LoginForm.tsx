"use client";

import { AlertCircle, Lock, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminInput, AdminLabel } from "@/components/ui/admin/primitives";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function LoginForm({ isConfigured }: { isConfigured: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const errorParam = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(() => {
    if (errorParam === "unauthorized") {
      return "Your account is not authorized or your session has expired.";
    }
    if (errorParam === "not_configured") {
      return "Supabase environment variables are not configured yet.";
    }
    if (errorParam === "auth_callback_failed") {
      return "Authentication callback failed. Please sign in with your password.";
    }
    return null;
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isConfigured) {
      setErrorMsg("Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local first.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        setErrorMsg("Invalid email address or password.");
        setIsLoading(false);
        return;
      }

      // Verify user has an active admin_profiles row before entering dashboard
      const { data: profile, error: profileError } = await supabase
        .from("admin_profiles")
        .select("role, is_active")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError || !profile || !profile.is_active) {
        await supabase.auth.signOut();
        setErrorMsg(
          "This account does not have active administrator access. Contact a Super Admin."
        );
        setIsLoading(false);
        return;
      }

      toast.success("Signed in to The LYCK Co. Admin Portal");
      const safeTarget =
        nextPath && nextPath.startsWith("/admin") && !nextPath.startsWith("//")
          ? nextPath
          : "/admin";
      router.push(safeTarget);
      router.refresh();
    } catch {
      setErrorMsg("Unable to connect to authentication service.");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div>
        <AdminLabel htmlFor="admin-email">Administrator Email</AdminLabel>
        <AdminInput
          id="admin-email"
          type="email"
          autoComplete="email"
          required
          placeholder="admin@thelyckco.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading || !isConfigured}
        />
      </div>

      <div>
        <AdminLabel htmlFor="admin-password">Password</AdminLabel>
        <AdminInput
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading || !isConfigured}
        />
      </div>

      <AdminButton
        type="submit"
        className="w-full"
        disabled={isLoading || !isConfigured}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in...
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            Sign In to Admin Portal
          </>
        )}
      </AdminButton>
    </form>
  );
}
