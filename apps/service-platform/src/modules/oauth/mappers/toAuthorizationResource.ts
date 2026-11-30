import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import type { AuthorizationView } from "../interfaces/AuthorizationView.ts";

/**
 * Turns a pending authorization into its `authorizations` resource for the
 * consent screen: the application, the product and the claims asked for.
 */
export function toAuthorizationResource(context: RequestContext, view: AuthorizationView): JsonApiResource {
  const { authorization, application } = view;
  const product =
    authorization.product === null ? undefined : findRegisteredProduct(context, authorization.product);
  return {
    type: "authorizations",
    id: authorization.id,
    attributes: {
      status: authorization.status,
      clientName: application.clientName,
      clientUri: application.clientUri,
      logoUri: application.logoUri,
      redirectUri: authorization.redirectUri,
      product: authorization.product,
      productName: product === undefined ? null : (product.manifest?.name ?? product.slug),
      claims: authorization.claims,
      expiresAt: authorization.expiresAt.toISOString(),
    },
    relationships: { application: { data: { type: "applications", id: application.id } } },
    links: { self: `/api/platform/v1/auth/authorizations/${authorization.id}` },
  };
}
