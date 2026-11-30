import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { totpStepMs } from "../../../shared/crypto/index.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";

/**
 * Turns an authenticator app into its `mfa-factors` resource. `lastUsedAt`
 * is the start of the time step of the last accepted code.
 */
export function toMfaFactorResource(_context: RequestContext, factor: MfaFactor): JsonApiResource {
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
    links: { self: `/api/platform/v1/organization/users/${factor.subjectId}/mfa/${factor.id}` },
  };
}
