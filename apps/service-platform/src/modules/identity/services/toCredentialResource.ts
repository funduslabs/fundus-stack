import type { IJsonApiResource } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";

/**
 * Turns a credential into its resource `service-account-credentials` with
 * the linkage of its service account. The secret is never part of it.
 */
export function toCredentialResource(
  _context: IRequestContext,
  credential: IServiceAccountCredential,
): IJsonApiResource {
  return {
    type: "service-account-credentials",
    id: credential.id,
    attributes: {
      kind: credential.kind,
      name: credential.name,
      publicKey: credential.publicKey,
      lastUsedAt: credential.lastUsedAt?.toISOString() ?? null,
      createdAt: credential.createdAt.toISOString(),
    },
    relationships: {
      serviceAccount: { data: { type: "service-accounts", id: credential.serviceAccountId } },
    },
    links: {
      self: `/api/platform/v1/organization/service-accounts/${credential.serviceAccountId}/service-account-credentials/${credential.id}`,
    },
  };
}
