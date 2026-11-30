import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * Throws `403` `reauthentication_required` unless the session of the
 * request proved a factor within `durations.reauthentication` (the sign-in
 * or `POST /auth/sessions/current/reauthenticate`), so a hijacked session
 * cannot change the second factor.
 */
export function assertRecentAuthentication(context: RequestContext): void {
  const authenticatedAt = context.principal?.credential.authenticatedAt.getTime() ?? 0;
  if (Date.now() - authenticatedAt <= context.config.durations.reauthentication) return;
  throw new FundusError(
    "reauthentication_required",
    "Confirm the session first: POST /auth/sessions/current/reauthenticate.",
    { status: 403 },
  );
}
