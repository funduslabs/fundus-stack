import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { OAuthResource } from "../interfaces/OAuthResource.ts";
import type { ResourcePathInput } from "../interfaces/ResourcePathInput.ts";

/**
 * The OAuth protected resource a product manifest declares at exactly this
 * path (`/api/<slug><declared path>`), or `undefined`.
 */
export function findOAuthResource(
  context: RequestContext,
  input: ResourcePathInput,
): OAuthResource | undefined {
  for (const product of context.registry.products) {
    for (const declared of product.manifest?.oauthResources ?? []) {
      const path = `/api/${product.slug}${declared}`;
      if (path === input.path) return { product, path };
    }
  }
  return undefined;
}
