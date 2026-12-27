import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { TOTP_STEP_MS } from "../../../constants/TOTP_STEP_MS.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";

/**
 * Turns an authenticator app into its `mfa-factors` resource. `lastUsedAt`
 * is the start of the time step of the last accepted code.
 *
 * @param _context - The request context, unused.
 * @param factor - The authenticator app to present; its secret is left out.
 * @returns The JSON:API resource.
 */
export function toMfaFactorResource(_context: IRequestContext, factor: IMfaFactor): IJsonApiResource {
  return {
    type: "mfa-factors",
    id: factor.id,
    attributes: {
      kind: "totp",
      name: factor.name,
      status: factor.status,
      lastUsedAt:
        factor.lastUsedCounter === null
          ? null
          : new Date(factor.lastUsedCounter * TOTP_STEP_MS).toISOString(),
      createdAt: factor.createdAt.toISOString(),
    },
    links: { self: `/api/platform/v1/organization/users/${factor.subjectId}/mfa-factors/${factor.id}` },
  };
}
