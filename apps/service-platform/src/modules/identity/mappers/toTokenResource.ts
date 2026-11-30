import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Token } from "../interfaces/Token.ts";

/**
 * Turns a token into its resource: `personal-access-tokens` under its
 * user, or `api-tokens` under its service account with the linkage of the
 * account. The secret is never part of it.
 */
export function toTokenResource(_context: RequestContext, token: Token): JsonApiResource {
  const attributes = {
    name: token.name,
    expiresAt: token.expiresAt?.toISOString() ?? null,
    lastUsedAt: token.lastUsedAt?.toISOString() ?? null,
    createdAt: token.createdAt.toISOString(),
  };
  if (token.principalType === "user") {
    return {
      type: "personal-access-tokens",
      id: token.id,
      attributes,
      links: { self: `/api/platform/v1/organization/users/${token.subjectId}/tokens/${token.id}` },
    };
  }
  return {
    type: "api-tokens",
    id: token.id,
    attributes,
    relationships: { serviceAccount: { data: { type: "service-accounts", id: token.subjectId } } },
    links: { self: `/api/platform/v1/organization/service-accounts/${token.subjectId}/tokens/${token.id}` },
  };
}
