import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";

/**
 * Turns a user's authorisation of an application into its
 * `authorized-applications` resource; its id is the application's.
 *
 * @param _context - The request context, unused.
 * @param authorized - The application with the user's sign-in and product consents.
 * @returns The JSON:API resource.
 */
export function toAuthorizedApplicationResource(
  _context: IRequestContext,
  authorized: IAuthorizedApplication,
): IJsonApiResource {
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
      self: `/api/platform/v1/organization/users/${authorized.userId}/authorized-applications/${application.id}`,
    },
  };
}
