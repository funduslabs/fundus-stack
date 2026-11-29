import type { NewSession } from "./NewSession.ts";

/**
 * Columns of a session to change.
 */
export type SessionChanges = Partial<
  Pick<
    NewSession,
    "authenticatedAt" | "lastActiveAt" | "revokedAt" | "mfa" | "reauthenticationFailures" | "ipAddress"
  >
>;
