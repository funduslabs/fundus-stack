import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";

/**
 * Turns a user's authorisation of an application into its
 * `authorized-applications` resource; its id is the application's.
 */
export function toAuthorizedApplicationResource(
  _context: RequestContext,
  authorized: AuthorizedApplication,
): JsonApiResource {
  const { application, signIn } = authorized;
  return {
    type: "authorized-applications",
    id: application.id,
    attributes: {
      name: application.clientName,
      clientUri: application.clientUri,
      logoUri: application.logoUri,
      applicationStatus: application.status,
      signIn:
        signIn === undefined
          ? null
          : {
              claims: signIn.claims,
              authorizedAt: signIn.authorizedAt.toISOString(),
              lastUsedAt: signIn.lastUsedAt?.toISOString() ?? null,
            },
      access: authorized.access.map((consent) => ({
        product: consent.product,
        authorizedAt: consent.authorizedAt.toISOString(),
        lastUsedAt: consent.lastUsedAt?.toISOString() ?? null,
      })),
      authorizedAt: authorized.authorizedAt.toISOString(),
      lastUsedAt: authorized.lastUsedAt?.toISOString() ?? null,
    },
    relationships: {
      user: { data: { type: "users", id: authorized.userId } },
      application: { data: { type: "applications", id: application.id } },
      products: { data: authorized.access.map((consent) => ({ type: "products", id: consent.product })) },
    },
    links: {
      self: `/api/platform/v1/organization/users/${authorized.userId}/applications/${application.id}`,
    },
  };
}
