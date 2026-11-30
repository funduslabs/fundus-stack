import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RecoveryCodeSet } from "../interfaces/RecoveryCodeSet.ts";
import type { UserFactorInput } from "../interfaces/UserFactorInput.ts";

/**
 * Turns the counted recovery codes of an authenticator app into their
 * `recovery-code-sets` resource, which has the id of the app.
 */
export function toRecoveryCodeSetResource(
  _context: RequestContext,
  input: UserFactorInput & { readonly set: RecoveryCodeSet },
): JsonApiResource {
  return {
    type: "recovery-code-sets",
    id: input.set.factorId,
    attributes: { remaining: input.set.remaining, createdAt: input.set.createdAt.toISOString() },
    relationships: { mfaFactor: { data: { type: "mfa-factors", id: input.factorId } } },
    links: { self: `/api/platform/v1/organization/users/${input.userId}/mfa/${input.factorId}/codes` },
  };
}
