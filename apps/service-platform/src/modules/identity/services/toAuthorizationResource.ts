import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import type { IAuthorizationView } from "../interfaces/IAuthorizationView.ts";

/**
 * Turns a pending authorization into its `authorizations` resource for the
 * consent screen: the application, the product and the claims asked for.
 *
 * @param view - The pending authorization with the application that asks.
 * @returns The JSON:API resource.
 */
export function toAuthorizationResource(view: IAuthorizationView): IJsonApiResource {
  const { authorization, application } = view;
  const product = authorization.product === null ? undefined : findRegisteredProduct(authorization.product);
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
      productName: product === undefined ? null : (product.manifest?.name.en ?? product.slug),
      claims: authorization.claims,
      expiresAt: authorization.expiresAt.toISOString(),
    },
    relationships: { application: { data: { type: "applications", id: application.id } } },
    links: { self: `/api/platform/v1/auth/authorizations/${authorization.id}` },
  };
}
