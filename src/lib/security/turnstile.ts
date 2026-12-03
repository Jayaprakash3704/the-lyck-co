const TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";
const TEST_SITE_KEY = "1x00000000000000000000AA";

export interface TurnstileVerificationResult {
  success: boolean;
  error?: string;
}

export function getTurnstileSiteKey(): string | null {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  return key || null;
}

export async function verifyTurnstileToken(
  token: string | undefined | null,
  remoteIp?: string | null
): Promise<TurnstileVerificationResult> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  const isProduction = process.env.NODE_ENV === "production";

  if (!secretKey) {
    if (isProduction) {
      return {
        success: false,
        error: "Spam protection is not configured on the server.",
      };
    }
    return {
      success: false,
      error: "TURNSTILE_SECRET_KEY is not configured.",
    };
  }

  // Prevent using Cloudflare dummy test keys in production
  if (
    isProduction &&
    (secretKey === TEST_SECRET_KEY ||
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() === TEST_SITE_KEY)
  ) {
    return {
      success: false,
      error: "Production Turnstile keys must be configured.",
    };
  }

  if (!token || token.trim().length < 5) {
    return {
      success: false,
      error: "Please complete the verification challenge.",
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secretKey);
    formData.append("response", token.trim());
    if (remoteIp) {
      formData.append("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      }
    );

    if (!res.ok) {
      return {
        success: false,
        error: "Verification service is temporarily unavailable.",
      };
    }

    const data = (await res.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };

    if (!data.success) {
      return {
        success: false,
        error: "Verification failed. Please try again.",
      };
    }

    return { success: true };
  } catch {
    return {
      success: false,
      error: "Unable to verify submission security token.",
    };
  }
}
