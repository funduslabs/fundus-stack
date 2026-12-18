import type { IJsonApiResource } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";

/**
 * Turns a credential into its resource `service-account-credentials` with
 * the linkage of its service account. The secret is never part of it.
 */
export function toCredentialResource(
  _context: RequestContext,
  credential: ServiceAccountCredential,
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
