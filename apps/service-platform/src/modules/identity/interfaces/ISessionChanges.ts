import type { INewSession } from "./INewSession.ts";

/**
 * Columns of a session to change.
 */
export type ISessionChanges = Partial<
  Pick<
    INewSession,
    "authenticatedAt" | "lastActiveAt" | "revokedAt" | "mfa" | "reauthenticationFailures" | "ipAddress"
  >
>;
