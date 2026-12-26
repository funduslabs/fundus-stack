import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRecoveryCodeSet } from "../interfaces/IRecoveryCodeSet.ts";
import type { IUserFactor } from "../interfaces/IUserFactor.ts";

/**
 * Turns the counted recovery codes of an authenticator app into their
 * `recovery-code-sets` resource, which has the id of the app.
 *
 * @param _context - The request context, unused.
 * @param input - The user and the app, and the count and creation time of its recovery codes.
 * @returns The JSON:API resource.
 */
export function toRecoveryCodeSetResource(
  _context: IRequestContext,
  input: IUserFactor & { readonly set: IRecoveryCodeSet },
): IJsonApiResource {
  return {
    type: "recovery-code-sets",
    id: input.set.factorId,
    attributes: { remaining: input.set.remaining, createdAt: input.set.createdAt.toISOString() },
    relationships: { mfaFactor: { data: { type: "mfa-factors", id: input.factorId } } },
    links: { self: `/api/platform/v1/auth/mfa-factors/${input.factorId}/recovery-codes` },
  };
}
