import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { OAuthResource } from "../interfaces/OAuthResource.ts";
import type { ResourcePathInput } from "../interfaces/ResourcePathInput.ts";
import { matchOAuthResource } from "./matchOAuthResource.ts";

/**
 * The OAuth protected resource a product manifest declares at exactly this
 * path (`/api/<slug><declared path>`, `{parameter}` segments filled in),
 * or `undefined`.
 */
export function findOAuthResource(
  context: RequestContext,
  input: ResourcePathInput,
): OAuthResource | undefined {
  const resource = matchOAuthResource(context, input);
  return resource?.path === input.path ? resource : undefined;
}
