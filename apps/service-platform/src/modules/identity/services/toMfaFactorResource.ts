import type { IJsonApiResource } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { totpStepMs } from "../../../constants/totpStepMs.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";

/**
 * Turns an authenticator app into its `mfa-factors` resource. `lastUsedAt`
 * is the start of the time step of the last accepted code.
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
        factor.lastUsedCounter === null ? null : new Date(factor.lastUsedCounter * totpStepMs).toISOString(),
      createdAt: factor.createdAt.toISOString(),
    },
    links: { self: `/api/platform/v1/organization/users/${factor.subjectId}/mfa-factors/${factor.id}` },
  };
}
