import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { UserRole } from "@/lib/types";

// Simple in-memory rate limiter for login & API endpoints
const rateLimitMap = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxAttempts = 10,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(key) ?? []).filter(
    (t) => now - t < windowMs
  );
  if (timestamps.length >= maxAttempts) {
    rateLimitMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  return true;
}

export interface AdminSession {
  userId: string;
  email: string;
  role: "owner" | "staff";
}

/**
 * Server-side permission check for every admin page and API route.
 * Rejects unauthenticated users, regular customers, and staff attempting owner-only actions.
 */
export async function requireAdmin(
  requiredRole: "owner" | "staff" = "staff"
): Promise<{ session: AdminSession | null; error: string | null; status: number }> {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return { session: null, error: "Supabase not configured", status: 503 };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { session: null, error: "Unauthorized", status: 401 };
  }

  // Enforce 2FA (AAL2) if user has verified TOTP factors
  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (
    aalData &&
    aalData.nextLevel === "aal2" &&
    aalData.currentLevel !== "aal2"
  ) {
    return {
      session: null,
      error: "Two-factor authentication required",
      status: 401,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .single();

  const role = profile?.role as UserRole | undefined;
  if (role !== "owner" && role !== "staff") {
    return { session: null, error: "Forbidden: Admin access only", status: 403 };
  }

  if (requiredRole === "owner" && role !== "owner") {
    return {
      session: null,
      error: "Forbidden: Owner permission required",
      status: 403,
    };
  }

  return {
    session: {
      userId: user.id,
      email: profile?.email ?? user.email ?? "",
      role,
    },
    error: null,
    status: 200,
  };
}

export async function logAdminAction(params: {
  actorId: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown>;
}) {
  const admin = createAdminSupabase();
  if (!admin) return;
  await admin.from("audit_logs").insert({
    actor_id: params.actorId,
    actor_role: params.actorRole,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    details: params.details ?? {},
  });
}
