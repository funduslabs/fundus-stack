import { FILLER_JWT_SECONDS } from "../constants/FILLER_JWT_SECONDS.ts";
import { SERVICE_JWT_SECONDS } from "../constants/SERVICE_JWT_SECONDS.ts";
import type { ITenant } from "../interfaces/ITenant.ts";

/**
 * How long a JWT for a tenant is valid: 60 seconds, but in a demo that is not
 * handed over yet 15, whoever gets it and for what. So every JWT from before
 * the hand-over has expired when the owner of the demo gets in.
 *
 * @param tenant - The tenant the JWT is for.
 * @returns The lifetime in seconds.
 */
export function serviceJwtSecondsOf(tenant: Pick<ITenant, "phase">): number {
  return tenant.phase === "handed_over" ? SERVICE_JWT_SECONDS : FILLER_JWT_SECONDS;
}
