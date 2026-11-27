import { FundusError } from "@fundusstack/core";
import type { Session } from "./types.ts";

/**
 * What every product needs from authentication. The concrete implementation
 * (sessions store, OIDC/SAML client) is provided by a shared adapter so that
 * single sign-on works once for the whole stack.
 */
export interface AuthProvider {
  getSession(request: Request): Promise<Session | null>;
  signInWithPassword(input: { email: string; password: string }): Promise<Session>;
  /** Starts an SSO flow; the caller redirects the browser to `redirectUrl`. */
  beginSso(input: { methodId: string; returnTo: string }): Promise<{ redirectUrl: string }>;
  signOut(sessionId: string): Promise<void>;
}

/** Returns the session or throws an `unauthenticated` error (HTTP 401). */
export async function requireSession(provider: AuthProvider, request: Request): Promise<Session> {
  const session = await provider.getSession(request);
  if (!session) throw new FundusError("unauthenticated", "Sign-in required");
  if (Date.parse(session.expiresAt) <= Date.now()) {
    throw new FundusError("unauthenticated", "Session expired");
  }
  return session;
}
