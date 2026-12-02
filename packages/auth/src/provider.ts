import { FundusError } from "@funduslabs/core";
import type { Session } from "./types.ts";

/**
 * Sessions and SSO for the platform's login. Products never sign users in.
 * There is no email-code method: that flow is the platform's own interaction
 * API (ADR 0014).
 *
 * Transitional: moves to `@funduslabs/identity` with the connector contract
 * (ADR G-0011, ADR 0014). Do not program products against it.
 */
export interface AuthProvider {
  getSession(request: Request): Promise<Session | null>;
  /** Starts an SSO flow; the caller redirects the browser to `redirectUrl`. */
  beginSso(input: { methodId: string; returnTo: string }): Promise<{ redirectUrl: string }>;
  signOut(sessionId: string): Promise<void>;
}

/**
 * Returns the session or throws an `unauthenticated` error (HTTP 401). A
 * sign-in that still waits for a code or MFA is not a session, so it never
 * passes.
 */
export async function requireSession(provider: AuthProvider, request: Request): Promise<Session> {
  const session = await provider.getSession(request);
  if (!session) throw new FundusError("unauthenticated", "Sign-in required");
  if (Date.parse(session.expiresAt) <= Date.now()) {
    throw new FundusError("unauthenticated", "Session expired");
  }
  return session;
}
